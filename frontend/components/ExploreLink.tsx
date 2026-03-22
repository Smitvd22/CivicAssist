'use client';

import Link from 'next/link';
import { useDynamicResultsPath } from '../hooks/useDynamicResultsPath';

type ExploreLinkProps = {
  className?: string;
};

export default function ExploreLink({ className }: ExploreLinkProps) {
  const { path } = useDynamicResultsPath();
  return (
    <Link href={path ?? '/results'} className={className}>
      Explore
    </Link>
  );
}
