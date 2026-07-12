const DashboardSkeleton = () => (
  <div className="min-h-screen bg-slate-900 p-6">
    <div className="skeleton skeleton-title" />
    <div className="skeleton skeleton-subtitle" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
      {[1, 2, 3].map((item) => <div key={item} className="skeleton skeleton-card" />)}
    </div>
    <div className="skeleton skeleton-panel mt-8" />
  </div>
);

export default DashboardSkeleton;
