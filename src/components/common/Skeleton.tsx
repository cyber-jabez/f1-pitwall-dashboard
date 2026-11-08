import React from 'react'

export interface SkeletonProps {
  className?: string
  width?: string | number
  height?: string | number
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  width,
  height,
}) => {
  return (
    <div
      style={{ width, height }}
      className={`relative overflow-hidden bg-graphite-900 border border-white/[0.04] before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/[0.06] before:to-transparent ${className}`}
    />
  )
}

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 10 }) => {
  return (
    <div className="w-full flex flex-col divide-y divide-white/[0.05] border-t border-b border-white/[0.08]">
      <div className="h-10 bg-graphite-900/60 px-4 flex items-center gap-4">
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-3 w-24 ml-auto" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-10 px-4 flex items-center gap-4">
          <Skeleton className="h-3 w-8" />
          <Skeleton className="h-3.5 w-40" />
          <Skeleton className="h-3 w-20 ml-auto" />
        </div>
      ))}
    </div>
  )
}

export default Skeleton

