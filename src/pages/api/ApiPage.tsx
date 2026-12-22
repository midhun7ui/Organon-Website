import { useSearchParams } from 'react-router-dom'
import { AlertTriangle, Terminal } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card, CardHeader } from '@/components/ui/Card'
import { CodeBlock } from '@/components/ui/CodeBlock'
import {
  API_ENDPOINTS,
  API_ERROR_MAPPINGS,
  CLI_COMMANDS,
} from '@/data/apiSpec'
import { cn } from '@/utils/cn'

export function ApiPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const focusId = searchParams.get('id')
  const active =
    API_ENDPOINTS.find((ep) => ep.id === focusId) ?? API_ENDPOINTS[0]

  const selectEndpoint = (id: string) => {
    setSearchParams({ id })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
              API &amp; CLI Reference
            </h1>
            <Badge variant="emerald">7 HTTP/SSE Endpoints</Badge>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Verified Pydantic schemas from{' '}
            <code className="text-zinc-300">Organon/core/api/schemas.py</code>, FastAPI &amp;{' '}
            <code className="text-zinc-300">OrganonASGIApp</code> routing, error mappings, and{' '}
            <code className="text-zinc-300">organon</code> CLI commands.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Endpoint Sidebar */}
        <Card className="lg:col-span-4">
          <CardHeader title="Endpoints" description="Select a route to inspect schema & cURL" />
          <div className="divide-y divide-zinc-800/70">
            {API_ENDPOINTS.map((ep) => {
              const isSelected = ep.id === active.id
              return (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => selectEndpoint(ep.id)}
                  className={cn(
                    'flex w-full items-start gap-2.5 px-4 py-3 text-left transition',
                    isSelected ? 'bg-emerald-500/10' : 'hover:bg-zinc-900/70',
                  )}
                >
                  <Badge
                    variant={ep.method === 'GET' ? 'sky' : 'emerald'}
                    className="mt-0.5 w-12 justify-center"
                  >
                    {ep.method}
                  </Badge>
                  <div className="min-w-0">
                    <div className="truncate font-mono text-xs font-semibold text-zinc-100">
                      {ep.path}
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-zinc-400">
                      {ep.summary}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </Card>

        {/* Endpoint Spec */}
        <div className="space-y-5 lg:col-span-8">
          <Card>
            <CardHeader
              title={`${active.method} ${active.path}`}
              description={active.summary}
              action={
                active.authRequired ? (
                  <Badge variant="amber">
                    Auth: {active.requiredAction ?? 'Required'}
                  </Badge>
                ) : (
                  <Badge variant="emerald">Public</Badge>
                )
              }
            />
            <div className="space-y-5 p-5 text-xs">
              <p className="leading-relaxed text-zinc-300">{active.description}</p>

              {active.notes?.length ? (
                <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-amber-200">
                  {active.notes.map((note) => (
                    <div key={note} className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <span>{note}</span>
                    </div>
                  ))}
                </div>
              ) : null}

              {/* Status Codes */}
              <div>
                <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  Status Codes
                </h4>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {active.statusCodes.map((sc) => (
                    <div
                      key={sc.code}
                      className="rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1"
                    >
                      <span
                        className={cn(
                          'font-mono font-semibold',
                          sc.code < 300 ? 'text-emerald-400' : 'text-amber-300',
                        )}
                      >
                        {sc.code}
                      </span>{' '}
                      <span className="text-zinc-400">— {sc.meaning}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Request Schema */}
              {active.requestFields.length > 0 ? (
                <div>
                  <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    Request Schema
                  </h4>
                  <div className="mt-1.5 overflow-x-auto rounded-md border border-zinc-800">
                    <table className="w-full text-left">
                      <thead className="bg-zinc-900/80 font-mono text-[10px] uppercase text-zinc-500">
                        <tr>
                          <th className="px-3 py-2">Field</th>
                          <th className="px-3 py-2">Type</th>
                          <th className="px-3 py-2">Required</th>
                          <th className="px-3 py-2">Description</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/70">
                        {active.requestFields.map((f) => (
                          <tr key={f.name}>
                            <td className="px-3 py-2 font-mono text-emerald-300">
                              {f.name}
                            </td>
                            <td className="px-3 py-2 font-mono text-zinc-300">
                              {f.type}
                            </td>
                            <td className="px-3 py-2 font-mono text-zinc-400">
                              {f.required ? 'yes' : 'no'}
                              {f.constraints ? ` (${f.constraints})` : ''}
                            </td>
                            <td className="px-3 py-2 text-zinc-400">
                              {f.description}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}

              {/* Response Schema */}
              <div>
                <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  Response Schema
                </h4>
                <div className="mt-1.5 overflow-x-auto rounded-md border border-zinc-800">
                  <table className="w-full text-left">
                    <thead className="bg-zinc-900/80 font-mono text-[10px] uppercase text-zinc-500">
                      <tr>
                        <th className="px-3 py-2">Field</th>
                        <th className="px-3 py-2">Type</th>
                        <th className="px-3 py-2">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/70">
                      {active.responseFields.map((f) => (
                        <tr key={f.name}>
                          <td className="px-3 py-2 font-mono text-sky-300">
                            {f.name}
                          </td>
                          <td className="px-3 py-2 font-mono text-zinc-300">
                            {f.type}
                          </td>
                          <td className="px-3 py-2 text-zinc-400">
                            {f.description}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid gap-4 xl:grid-cols-2">
                <CodeBlock
                  code={active.curlExample}
                  language="bash"
                  title="cURL Example"
                />
                <CodeBlock
                  code={active.exampleResponse}
                  language={active.path === '/v1/query/stream' ? 'sse' : 'json'}
                  title="Example Response"
                />
              </div>

              {active.exampleRequest ? (
                <CodeBlock
                  code={active.exampleRequest}
                  language="json"
                  title="Example Request Payload"
                />
              ) : null}
            </div>
          </Card>
        </div>
      </div>

      {/* Error Mapping + CLI Reference */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Domain Exception Status Mapping"
            description="OrganonAPIService.map_exception() in Organon/core/api/service.py"
          />
          <div className="divide-y divide-zinc-800/70 text-xs">
            {API_ERROR_MAPPINGS.map((row) => (
              <div key={row.code} className="flex items-start gap-3 px-4 py-2.5">
                <Badge variant={row.code >= 500 ? 'rose' : 'amber'}>
                  {row.code}
                </Badge>
                <div>
                  <div className="font-mono text-zinc-200">{row.exception}</div>
                  <div className="mt-0.5 text-zinc-400">{row.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="CLI Commands (organon)"
            description="Typer entrypoint in Organon/core/cli/main.py"
          />
          <div className="divide-y divide-zinc-800/70 text-xs">
            {CLI_COMMANDS.map((cmd) => (
              <div key={cmd.command} className="px-4 py-3">
                <div className="flex items-center gap-2 font-mono font-semibold text-emerald-300">
                  <Terminal className="h-3.5 w-3.5" />
                  {cmd.command}
                </div>
                <p className="mt-1 text-zinc-300">{cmd.purpose}</p>
                <p className="mt-1 font-mono text-[11px] text-zinc-500">
                  {cmd.flags}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
