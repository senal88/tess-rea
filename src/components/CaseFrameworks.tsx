import { useEffect, useState } from 'react'
import { frameworksService, type FrameworkRecord } from '@/services/frameworks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Wand2, Copy, Trash2, FileText, Loader2, CheckCircle2, MessageSquare } from 'lucide-react'
import { toast } from 'sonner'

interface Props {
  caseId: string
  onCountChange?: (items: FrameworkRecord[]) => void
}

export function CaseFrameworks({ caseId, onCountChange }: Props) {
  const [items, setItems] = useState<FrameworkRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [openId, setOpenId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    frameworksService
      .listByCase(caseId)
      .then((list) => {
        if (cancelled) return
        setItems(list)
        onCountChange?.(list)
      })
      .catch((err) => {
        console.error('Erro ao carregar frameworks do caso:', err)
        toast.error('Falha ao carregar frameworks do caso')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
    // onCountChange is a setState setter from the parent — stable identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseId])

  async function handleDelete(fwId: string) {
    try {
      await frameworksService.remove(fwId)
      const next = items.filter((f) => f.id !== fwId)
      setItems(next)
      onCountChange?.(next)
      toast.success('Framework removido')
    } catch {
      toast.error('Falha ao remover framework')
    }
  }

  async function handleCopy(content: string) {
    try {
      await navigator.clipboard.writeText(content)
      toast.success('Framework copiado para a área de transferência!')
    } catch {
      toast.error('Não foi possível copiar automaticamente')
    }
  }

  return (
    <Card className="border-border">
      <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Wand2 className="h-4 w-4 text-primary" />
            Frameworks Gerados pelo Agente TESS
          </CardTitle>
          <CardDescription className="text-[11px]">
            Frameworks de prompts gerados no modo dedicado, salvos neste caso.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0 space-y-3">
        {loading ? (
          <div className="flex items-center gap-2 py-3 text-xs text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Carregando frameworks…
          </div>
        ) : items.length === 0 ? (
          <p className="text-xs text-muted-foreground italic py-2">
            Nenhum framework salvo neste caso. Gere um em <strong>Gerar Framework</strong> no menu e
            salve-o aqui.
          </p>
        ) : (
          items.map((fw) => (
            <div key={fw.id} className="rounded-lg border border-border p-3 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{fw.title}</p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    <Badge variant="secondary" className="text-[10px] font-mono">
                      {fw.target_type}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      {fw.modality.replace(/_/g, ' ')}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(fw.created).toLocaleString('pt-BR')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => setOpenId(openId === fw.id ? null : fw.id)}
                    aria-expanded={openId === fw.id}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {openId === fw.id ? 'Fechar' : 'Ver'}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(fw.id)}
                    aria-label={`Remover framework ${fw.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {openId === fw.id && (
                <div className="rounded-md border border-border bg-secondary/30 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      className="text-[10px] border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                    >
                      <CheckCircle2 className="h-3 w-3 mr-1" /> Conteúdo salvo
                    </Badge>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => handleCopy(fw.content)}
                      aria-label={`Copiar framework ${fw.title}`}
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copiar
                    </Button>
                  </div>
                  <pre className="whitespace-pre-wrap text-xs font-mono leading-relaxed max-h-[400px] overflow-y-auto">
                    {fw.content}
                  </pre>
                </div>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
