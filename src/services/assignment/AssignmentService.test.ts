import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AssignmentService } from './AssignmentService';
import type {
  Assignment,
  Contributor,
  IAssignmentRepository,
  IContributorRepository,
} from '@domain';
import {
  AssignmentPriority,
  AssignmentStatus,
  ContributorRole,
  ContributorStatus,
  ActivityType,
} from '@domain';
import { isDomainError } from '@lib/errors';
import type { IActivityService } from '../activity/IActivityService';

function makeContributor(overrides: Partial<Contributor> = {}): Contributor {
  return {
    id: 'contrib-owner',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    workspaceId: 'ws-1',
    name: 'Workspace Owner',
    email: 'owner@workledger.dev',
    avatar: '',
    role: ContributorRole.Owner,
    joinedAt: '2026-01-01T00:00:00.000Z',
    status: ContributorStatus.Active,
    ...overrides,
  };
}

function makeAssignment(overrides: Partial<Assignment> = {}): Assignment {
  return {
    id: 'asg-1',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    workspaceId: 'ws-1',
    milestoneId: null,
    contributorId: 'contrib-dev',
    reviewerId: 'contrib-owner',
    title: 'Implement unit test suite',
    description: 'Add Vitest coverage for core services',
    priority: AssignmentPriority.High,
    tags: ['testing'],
    assignedOn: '2026-01-01',
    deadline: '2026-01-10',
    status: AssignmentStatus.Draft,
    revisionCount: 0,
    ...overrides,
  };
}

describe('AssignmentService', () => {
  let store: Map<string, Assignment>;
  let assignmentsRepo: IAssignmentRepository;
  let contributorsRepo: IContributorRepository;
  let activityService: IActivityService;
  let service: AssignmentService;

  beforeEach(() => {
    store = new Map();

    assignmentsRepo = {
      findById: vi.fn(async (id) => store.get(id) ?? null),
      findByWorkspace: vi.fn(async (wsId) =>
        Array.from(store.values()).filter((a) => a.workspaceId === wsId),
      ),
      findByContributor: vi.fn(async (wsId, cId) =>
        Array.from(store.values()).filter(
          (a) => a.workspaceId === wsId && a.contributorId === cId,
        ),
      ),
      findByMilestone: vi.fn(async (wsId, mId) =>
        Array.from(store.values()).filter(
          (a) => a.workspaceId === wsId && a.milestoneId === mId,
        ),
      ),
      findByStatus: vi.fn(async (wsId, status) =>
        Array.from(store.values()).filter(
          (a) => a.workspaceId === wsId && a.status === status,
        ),
      ),
      findByReviewer: vi.fn(async (wsId, rId) =>
        Array.from(store.values()).filter(
          (a) => a.workspaceId === wsId && a.reviewerId === rId,
        ),
      ),
      exists: vi.fn(async (id) => store.has(id)),
      create: vi.fn(async (a) => {
        store.set(a.id, a);
        return a;
      }),
      update: vi.fn(async (a) => {
        store.set(a.id, a);
        return a;
      }),
      delete: vi.fn(async (id) => {
        store.delete(id);
      }),
    };

    const owner = makeContributor();
    const member = makeContributor({
      id: 'contrib-dev',
      name: 'Developer',
      email: 'dev@workledger.dev',
      role: ContributorRole.Contributor,
    });

    contributorsRepo = {
      findById: vi.fn(async (id) => {
        if (id === owner.id) return owner;
        if (id === member.id) return member;
        return null;
      }),
      findByWorkspace: vi.fn(async () => [owner, member]),
      findByEmail: vi.fn(async () => null),
      exists: vi.fn(async (id) => id === owner.id || id === member.id),
      create: vi.fn(async (c) => c),
      update: vi.fn(async (c) => c),
    };

    activityService = {
      recordActivity: vi.fn(async (input) => ({
        id: 'act-1',
        createdAt: '2026-01-01T00:00:00.000Z',
        ...input,
      })),
      getActivitiesByWorkspace: vi.fn(async () => []),
      getActivitiesByAssignment: vi.fn(async () => []),
      getActivitiesByContributor: vi.fn(async () => []),
      getActivitiesByType: vi.fn(async () => []),
    };

    service = new AssignmentService(assignmentsRepo, activityService, contributorsRepo);
  });

  it('creates an assignment in Draft status and records AssignmentCreated activity', async () => {
    const result = await service.createAssignment(
      {
        workspaceId: 'ws-1',
        contributorId: 'contrib-dev',
        reviewerId: 'contrib-owner',
        title: 'Build CI pipeline',
        assignedOn: '2026-01-01',
        deadline: '2026-01-15',
      },
      'contrib-owner',
    );

    expect(isDomainError(result)).toBe(false);
    if (!isDomainError(result)) {
      expect(result.status).toBe(AssignmentStatus.Draft);
      expect(result.revisionCount).toBe(0);
      expect(store.has(result.id)).toBe(true);
    }

    expect(activityService.recordActivity).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ActivityType.AssignmentCreated,
        performedBy: 'contrib-owner',
      }),
    );
  });

  it('rejects assignment creation when actor is not an Owner', async () => {
    const result = await service.createAssignment(
      {
        workspaceId: 'ws-1',
        contributorId: 'contrib-dev',
        reviewerId: 'contrib-owner',
        title: 'Unauthorized task',
        assignedOn: '2026-01-01',
        deadline: '2026-01-15',
      },
      'contrib-dev',
    );

    expect(isDomainError(result)).toBe(true);
    if (isDomainError(result)) {
      expect(result.kind).toBe('PermissionError');
    }
  });

  it('transitions Draft -> Assigned -> Accepted -> In Progress', async () => {
    const draft = makeAssignment({ status: AssignmentStatus.Draft });
    store.set(draft.id, draft);

    const assigned = await service.assignContributor(draft.id, 'contrib-dev', 'contrib-owner');
    expect(isDomainError(assigned)).toBe(false);
    if (!isDomainError(assigned)) {
      expect(assigned.status).toBe(AssignmentStatus.Assigned);
    }

    const accepted = await service.acceptAssignment(draft.id, 'contrib-dev');
    expect(isDomainError(accepted)).toBe(false);
    if (!isDomainError(accepted)) {
      expect(accepted.status).toBe(AssignmentStatus.Accepted);
    }

    const started = await service.startAssignment(draft.id, 'contrib-dev');
    expect(isDomainError(started)).toBe(false);
    if (!isDomainError(started)) {
      expect(started.status).toBe(AssignmentStatus.InProgress);
    }
  });

  it('returns ConflictError when starting an assignment that has not been accepted', async () => {
    const assigned = makeAssignment({ status: AssignmentStatus.Assigned });
    store.set(assigned.id, assigned);

    const result = await service.startAssignment(assigned.id, 'contrib-dev');

    expect(isDomainError(result)).toBe(true);
    if (isDomainError(result)) {
      expect(result.kind).toBe('ConflictError');
    }
  });

  it('prevents deleting a Completed assignment and instructs archival instead', async () => {
    const completed = makeAssignment({ status: AssignmentStatus.Completed });
    store.set(completed.id, completed);

    const result = await service.deleteAssignment(completed.id, 'contrib-owner');

    expect(isDomainError(result)).toBe(true);
    if (isDomainError(result)) {
      expect(result.kind).toBe('ConflictError');
    }
  });
});
