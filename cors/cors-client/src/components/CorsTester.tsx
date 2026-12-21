import React, { useState } from "react";

interface ApiResponse {
	status?: string;
	message?: string;
	clientOrigin?: string;
	timestamp?: string;
	receivedData?: string | undefined;
	receivedClientVersion?: string;
	receivedCookies?: string;
	error?: string;
	reason?: string;
	detail?: string;
}

const CorsTester: React.FC = () => {
	const [targetUrl, setTargetUrl] = useState<string>(
		"http://localhost:5001/api/public-data",
	);
	const [includeCredentials, setIncludeCredentials] = useState<boolean>(true);
	const [sendCustomHeader, setSendCustomHeader] = useState<boolean>(true);
	const [httpMethod, setHttpMethod] = useState<"GET" | "POST">("GET");
	const [loading, setLoading] = useState<boolean>(false);
	const [responseHeaders, setResponseHeaders] = useState<
		Record<string, string>
	>({});
	const [responseBody, setResponseBody] = useState<ApiResponse | null>(null);
	const [statusCode, setStatusCode] = useState<number | null>(null);
	const [corsError, setCorsError] = useState<string | null>(null);

	const handleTestRequest = async () => {
		setLoading(true);
		setCorsError(null);
		setResponseBody(null);
		setResponseHeaders({});
		setStatusCode(null);

		try {
			const headers: Record<string, string> = {
				"Content-Type": "application/json",
			};

			if (sendCustomHeader) {
				headers["X-Client-Version"] = "1.0.4-react-client";
			}

			const options: RequestInit = {
				method: httpMethod,
				headers,
				credentials: includeCredentials ? "include" : "omit",
			};

			if (httpMethod === "POST") {
				options.body = JSON.stringify({
					clientSentAt: new Date().toISOString(),
					appName: "React CORS demo",
					author: "Sanjib Adhya",
				});
			}

			const res = await fetch(targetUrl, options);

			setStatusCode(res.status);

			// Extract exposed headers (only headers listed in Access-Control-Expose-Headers can be read)
			const extractedHeaders: Record<string, string> = {};
			const exposedKeys = [
				"x-server-timestamp",
				"x-ratelimit-limit",
				"x-ratelimit-remaining",
				"content-type",
			];

			exposedKeys.forEach((key) => {
				const val = res.headers.get(key);
				if (val) extractedHeaders[key] = val;
			});

			setResponseHeaders(extractedHeaders);

			const data = await res.json();
			setResponseBody(data);
		} catch (err: unknown) {
			console.error("Fetch caught an error:", err);

			const errorMessage = err instanceof Error ? err.message : "Unknown error";

			// when CORS fails, browser intentionally hides HTTP details from JS for security reasons
			setCorsError(
				errorMessage === "Failed to fetch" ?
					"Browser CORS block or network error: The browser blocked this cross-origin request due to Same-origin policy (missing or mismatched Access-Control-Allow-Origin header)"
				:	"Unknown error",
			);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className='max-w-4xl mx-auto p-6 bg-slate-900 text-slate-100 rounded-2xl shadow-2xl border border-slate-800 font-sans'>
			{/* Header */}
			<div className='flex items-center justify-between border-b border-slate-800 pb-4 mb-6'>
				<div>
					<h2 className='text-2xl font-bold text-sky-400 flex items-center gap-2'>
						<span>🌐</span> CORS Inspector & Live Diagnostic Sandbox
					</h2>
					<p className='text-sm text-slate-400 mt-1'>
						Analyze Cross-Origin Resource Sharing preflights, credentials, and
						exposed headers.
					</p>
				</div>
				<div className='px-3 py-1 bg-slate-800 rounded-full border border-slate-700 text-xs text-slate-300'>
					Client Origin:{" "}
					<span className='text-emerald-400 font-mono'>
						{typeof window !== "undefined" ?
							window.location.origin
						:	"localhost:5173"}
					</span>
				</div>
			</div>

			{/* Control Panel */}
			<div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
				<div className='space-y-4'>
					<div>
						<label className='block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1'>
							Target API Endpoint
						</label>
						<input
							type='text'
							value={targetUrl}
							onChange={(e) => setTargetUrl(e.target.value)}
							className='w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono'
						/>
					</div>

					<div className='flex gap-4'>
						<div className='flex-1'>
							<label className='block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1'>
								HTTP Method
							</label>
							<select
								value={httpMethod}
								onChange={(e) =>
									setHttpMethod(e.target.value as "GET" | "POST")
								}
								className='w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono'>
								<option value='GET'>GET (Simple or Preflighted)</option>
								<option value='POST'>POST (Preflight Trigger)</option>
							</select>
						</div>
					</div>
				</div>

				<div className='space-y-3 bg-slate-950/50 p-4 rounded-xl border border-slate-800/80'>
					<div className='text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2'>
						CORS Security Request Options
					</div>

					<label className='flex items-center gap-3 cursor-pointer select-none'>
						<input
							type='checkbox'
							checked={includeCredentials}
							onChange={(e) => setIncludeCredentials(e.target.checked)}
							className='w-4 h-4 rounded text-sky-500 focus:ring-sky-400 bg-slate-900 border-slate-700'
						/>
						<div>
							<span className='text-sm font-medium text-slate-200'>
								Include Credentials
							</span>
							<span className='block text-xs text-slate-500'>
								Sends cookies / Auth headers (`credentials: 'include'`)
							</span>
						</div>
					</label>

					<label className='flex items-center gap-3 cursor-pointer select-none'>
						<input
							type='checkbox'
							checked={sendCustomHeader}
							onChange={(e) => setSendCustomHeader(e.target.checked)}
							className='w-4 h-4 rounded text-sky-500 focus:ring-sky-400 bg-slate-900 border-slate-700'
						/>
						<div>
							<span className='text-sm font-medium text-slate-200'>
								Send Custom Header
							</span>
							<span className='block text-xs text-slate-500'>
								Attaches `X-Client-Version` (forces OPTIONS Preflight)
							</span>
						</div>
					</label>
				</div>
			</div>

			{/* Action Button */}
			<div className='mb-6'>
				<button
					onClick={handleTestRequest}
					disabled={loading}
					className='w-full py-3 px-4 bg-sky-600 hover:bg-sky-500 active:bg-sky-700 disabled:opacity-50 text-white font-semibold rounded-xl shadow-lg shadow-sky-600/30 transition-all flex items-center justify-center gap-2'>
					{loading ?
						<>
							<svg
								className='animate-spin h-5 w-5 text-white'
								viewBox='0 0 24 24'>
								<circle
									className='opacity-25'
									cx='12'
									cy='12'
									r='10'
									stroke='currentColor'
									strokeWidth='4'
									fill='none'
								/>
								<path
									className='opacity-75'
									fill='currentColor'
									d='M4 12a8 8 0 018-8v8H4z'
								/>
							</svg>
							<span>Dispatching Cross-Origin Request...</span>
						</>
					:	<>
							<span>⚡ Execute Cross-Origin Fetch</span>
						</>
					}
				</button>
			</div>

			{/* Results Section */}
			<div className='space-y-4'>
				{corsError && (
					<div className='p-4 bg-rose-950/60 border border-rose-800 rounded-xl text-rose-200 text-sm'>
						<div className='flex items-center gap-2 font-bold text-rose-400 mb-1'>
							<span>⛔</span> CORS Preflight or Origin Failure
						</div>
						<p>{corsError}</p>
						<p className='mt-2 text-xs text-rose-300/80'>
							Check server console: Verify if `origin` was rejected by the
							allowedOrigins whitelist or if the server crashed.
						</p>
					</div>
				)}

				{statusCode !== null && (
					<div className='flex items-center gap-3'>
						<span className='text-xs uppercase tracking-wider text-slate-400'>
							Response Status:
						</span>
						<span
							className={`px-3 py-0.5 rounded-full text-xs font-bold font-mono ${
								statusCode >= 200 && statusCode < 300 ?
									"bg-emerald-950 text-emerald-400 border border-emerald-800"
								:	"bg-rose-950 text-rose-400 border border-rose-800"
							}`}>
							{statusCode}{" "}
							{statusCode === 200 ?
								"OK"
							: statusCode === 403 ?
								"FORBIDDEN"
							:	""}
						</span>
					</div>
				)}

				{/* Exposed Headers Viewer */}
				{Object.keys(responseHeaders).length > 0 && (
					<div className='p-4 bg-slate-950 rounded-xl border border-slate-800'>
						<div className='text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2 flex items-center gap-2'>
							<span>🔍</span> Accessible Exposed Headers (via JavaScript)
						</div>
						<div className='grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono'>
							{Object.entries(responseHeaders).map(([key, val]) => (
								<div
									key={key}
									className='flex justify-between bg-slate-900 px-3 py-1.5 rounded border border-slate-800'>
									<span className='text-slate-400'>{key}:</span>
									<span className='text-emerald-300 font-semibold'>{val}</span>
								</div>
							))}
						</div>
					</div>
				)}

				{/* Body Viewer */}
				{responseBody && (
					<div className='p-4 bg-slate-950 rounded-xl border border-slate-800'>
						<div className='text-xs font-semibold uppercase tracking-wider text-sky-400 mb-2'>
							Parsed JSON Response Body
						</div>
						<pre className='text-xs font-mono text-emerald-300 overflow-x-auto p-3 bg-slate-900/80 rounded-lg'>
							{JSON.stringify(responseBody, null, 2)}
						</pre>
					</div>
				)}
			</div>
		</div>
	);
};

export default CorsTester;
