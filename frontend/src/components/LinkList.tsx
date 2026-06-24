import type { Link } from '../types.js';

interface LinkListProps {
	links: Link[];
}

export default function LinkList({ links }: LinkListProps) {
	if (links.length === 0) {
		return (
			<div className='empty card'>No links yet. Create one above!</div>
		);
	}

	return (
		<div className='card'>
			<h2>Created links</h2>
			<table>
				<thead>
					<tr>
						<th>Short code</th>
						<th>Original URL</th>
						<th>Created</th>
					</tr>
				</thead>
				<tbody>
					{links.map((link) => (
						<tr key={link.id}>
							<td>
								<a
									href={`/${link.code}`}
									target='_blank'
									rel='noreferrer'
								>
									{link.code}
								</a>
							</td>
							<td>
								<a
									href={link.originalUrl}
									target='_blank'
									rel='noreferrer'
								>
									{link.originalUrl}
								</a>
							</td>
							<td>{new Date(link.createdAt).toLocaleString()}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
