import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ReviewService } from './ReviewService';
import type {
  Assignment,
  Contributor,
  IAssignmentRepository,
  IContributorRepository,
  IReviewRepository,
  Review,
  ReviewScores,
} from '@domain';
import {
  ActivityType,
  AssignmentPriority,
  AssignmentStatus,
  ContributorRole,
  ContributorStatus,
} from '@domain';
import { isDomainError } from '@lib/errors';
import type { IActivityService } from '../activity/IActivityService';

const VALID_SCORES: ReviewScores = {
  technicalQuality: 9,
  documentation: 8,
  communication: 8,
  ownership: 9,
  problemSolving: 8,
  timeliness: 9,
};

function makeContributor(overrides: Partial<Contributor> = {}): Contributor {
  return {
    id: 'contrib-reviewer',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    workspaceId: 'ws-1',
    name: 'Reviewer',
    email: 'reviewer@workledger.dev',
    avatar: '',
    role: ContributorRole.Reviewer,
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
    reviewerId: 'contrib-reviewer',
    title: 'Implement ReviewService tests',
    description: '',
    priority: AssignmentPriority.Medium,
    tags: [],
    assignedOn: '2026-01-01',
    deadline: '2026-01-10',
    status: AssignmentStatus.UnderReview,
    revisionCount: 0,
    ...overrides,
  };
}

describe('ReviewService', () => {
  let assignmentStore: Map<string, Assignment>;
  let reviewStore: Map<string, Review>;
  let reviewsRepo: IReviewRepository;
  let assignmentsRepo: IAssignmentRepository;
  let contributorsRepo: IContributorRepository;
  let activityService: IActivityService;
  let service: ReviewService;

  beforeEach(() => {
    assignmentStore = new Map([['asg-1', makeAssignment()]]);
    reviewStore = new Map();

    reviewsRepo = {
      findById: vi.fn(async (id) => reviewStore.get(id) ?? null),
      findByAssignment: vi.fn(async (asgId) =>
        Array.from(reviewStore.values()).filter((r) => r.assignmentId === asgId),
      ),
      findBySubmission: vi.fn(async (subId) =>
        Array.from(reviewStore.values()).find((r) => r.submissionId === subId) ?? null,
      ),
      findByReviewer: vi.fn(async (rId) =>
        Array.from(reviewStore.values()).filter((r) => r.reviewedBy === rId),
      ),
      exists: vi.fn(async (id) => reviewStore.has(id)),
      create: vi.fn(async (r) => {
        reviewStore.set(r.id, r);
        return r;
      }),
      update: vi.fn(async (r) => {
        reviewStore.set(r.id, r);
        return r;
      }),
    };

    assignmentsRepo = {
      findById: vi.fn(async (id) => assignmentStore.get(id) ?? null),
      findByWorkspace: vi.fn(async () => Array.from(assignmentStore.values())),
      findByContributor: vi.fn(async () => Array.from(assignmentStore.values())),
      findByMilestone: vi.fn(async () => []),
      findByStatus: vi.fn(async () => []),
      findByReviewer: vi.fn(async () => Array.from(assignmentStore.values())),
      exists: vi.fn(async (id) => assignmentStore.has(id)),
      create: vi.fn(async (a) => {
        assignmentStore.set(a.id, a);
        return a;
      }),
      update: vi.fn(async (a) => {
        assignmentStore.set(a.id, a);
        return a;
      }),
      delete: vi.fn(async (id) => {
        assignmentStore.delete(id);
      }),
    };

    const reviewer = makeContributor();
    const contributor = makeContributor({
      id: 'contrib-dev',
      name: 'Dev',
      email: 'dev@workledger.dev',
      role: ContributorRole.Contributor,
    });

    contributorsRepo = {
      findById: vi.fn(async (id) => {
        if (id === reviewer.id) return reviewer;
        if (id === contributor.id) return contributor;
        return null;
      }),
      findByWorkspace: vi.fn(async () => [reviewer, contributor]),
      findByEmail: vi.fn(async () => null),
      exists: vi.fn(async (id) => id === reviewer.id || id === contributor.id),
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

    service = new ReviewService(reviewsRepo, assignmentsRepo, activityService, contributorsRepo);
  });

  it('publishes a review, transitions assignment to Completed, and records derived overallScore in activity', async () => {
    const result = await service.publishReview(
      {
        assignmentId: 'asg-1',
        submissionId: 'sub-1',
        reviewedBy: 'contrib-reviewer',
        reviewedOn: '2026-01-08',
        scores: VALID_SCORES,
        strengths: ['Clean tests'],
        improvements: [],
        feedback: 'Solid implementation.',
      },
      'contrib-reviewer',
    );

    expect(isDomainError(result)).toBe(false);
    expect(assignmentStore.get('asg-1')?.status).toBe(AssignmentStatus.Completed);

    expect(activityService.recordActivity).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ActivityType.ReviewPublished,
        metadata: expect.objectContaining({
          overallScore: 8.5,
        }),
      }),
    );
    expect(activityService.recordActivity).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ActivityType.AssignmentCompleted,
      }),
    );
  });

  it('returns ConflictError if assignment is not Submitted or Under Review', async () => {
    assignmentStore.set('asg-1', makeAssignment({ status: AssignmentStatus.InProgress }));

    const result = await service.publishReview(
      {
        assignmentId: 'asg-1',
        submissionId: 'sub-1',
        reviewedBy: 'contrib-reviewer',
        reviewedOn: '2026-01-08',
        scores: VALID_SCORES,
      },
      'contrib-reviewer',
    );

    expect(isDomainError(result)).toBe(true);
    if (isDomainError(result)) {
      expect(result.kind).toBe('ConflictError');
    }
  });

  it('requests revision, transitions assignment to Revision Requested, and increments revisionCount', async () => {
    const result = await service.requestRevision(
      'asg-1',
      'sub-1',
      'Please add edge-case assertions.',
      'contrib-reviewer',
    );

    expect(isDomainError(result)).toBe(false);
    const updated = assignmentStore.get('asg-1');
    expect(updated?.status).toBe(AssignmentStatus.RevisionRequested);
    expect(updated?.revisionCount).toBe(1);

    expect(activityService.recordActivity).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ActivityType.RevisionRequested,
        metadata: expect.objectContaining({
          revisionCount: 1,
        }),
      }),
    );
  });
});
