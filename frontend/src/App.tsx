import { useEffect, useState, useCallback } from 'react';
import UrlForm from './components/UrlForm.js';
import LinkList from './components/LinkList.js';
import { listLinks } from './api.js';
import type { Link } from './types.js';

export default function App() {
	const [links, setLinks] = useState<Link[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const refresh = useCallback(async () => {
		try {
			setError(null);
			const data = await listLinks();
			setLinks(data);
		} catch (err) {
			setError(
				err instanceof Error ? err.message : 'Failed to load links'
			);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		refresh();
	}, [refresh]);

	return (
		<div>
			<h1>URL Shortener</h1>
			<UrlForm onCreated={refresh} />
			{loading && <div className='empty'>Loading links...</div>}
			{error && <div className='error'>{error}</div>}
			{!loading && <LinkList links={links} />}
		</div>
	);
}
