import { useState, type FormEvent } from 'react';
import { createLink } from '../api.js';
import type { CreateLinkResponse } from '../types.js';

interface UrlFormProps {
	onCreated: () => void;
}

export default function UrlForm({ onCreated }: UrlFormProps) {
	const [url, setUrl] = useState('');
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [result, setResult] = useState<CreateLinkResponse | null>(null);

	async function handleSubmit(e: FormEvent) {
		e.preventDefault();
		setError(null);
		setResult(null);
		setLoading(true);

		try {
			const link = await createLink(url);
			setResult(link);
			setUrl('');
			onCreated();
		} catch (err) {
			setError(
				err instanceof Error ? err.message : 'Something went wrong'
			);
		} finally {
			setLoading(false);
		}
	}

	return (
		<div className='card'>
			<form onSubmit={handleSubmit}>
				<input
					type='url'
					placeholder='https://example.com'
					value={url}
					onChange={(e) => setUrl(e.target.value)}
					required
				/>
				<button type='submit' disabled={loading}>
					{loading ? 'Shortening...' : 'Shorten'}
				</button>
			</form>
			{error && <div className='error'>{error}</div>}
			{result && (
				<div className='success'>
					Short link created:{' '}
					<a href={result.shortUrl} target='_blank' rel='noreferrer'>
						{result.shortUrl}
					</a>
				</div>
			)}
		</div>
	);
}
