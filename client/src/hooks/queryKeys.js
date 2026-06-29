export const qk = {
  me: ['me'],
  videos: (params) => ['videos', params],
  video: (id) => ['video', id],
  categories: ['categories'],
  collections: ['collections'],
  collectionVideos: (id) => ['collection-videos', id],
  revisionsToday: ['revisions', 'today'],
  revisionSchedule: ['revisions', 'schedule'],
  analyticsOverview: ['analytics', 'overview'],
  analyticsByCategory: ['analytics', 'by-category'],
  analyticsProgress: ['analytics', 'watch-progress'],
  analyticsStreak: ['analytics', 'revision-streak'],
};
