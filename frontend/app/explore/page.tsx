'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDynamicResultsPath } from '../../hooks/useDynamicResultsPath';

export default function ExploreRedirectPage() {
	const router = useRouter();
	const { path, isReady } = useDynamicResultsPath({ deferUntilResolved: true });

	useEffect(() => {
		if (!isReady || !path) return;
		router.replace(path);
	}, [isReady, path, router]);

	return (
		<div className="flex items-center justify-center py-20">
			<span className="text-onSurfaceVariant">Preparing your personalised results...</span>
		</div>
	);
}
