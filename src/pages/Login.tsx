import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/context/AuthContext'
import { authService } from '@/services/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ShieldCheck, Eye, EyeOff, Loader2, KeyRound } from 'lucide-react'
import { toast } from 'sonner'

const loginSchema = z.object({
  email: z.string().email('Informe um e-mail válido'),
  password: z.string().min(1, 'A senha é obrigatória'),
})

const registerSchema = z.object({
  name: z.string().min(2, 'O nome deve ter no mínimo 2 caracteres'),
  email: z.string().email('Informe um e-mail válido corporativo'),
  password: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres'),
})

const resetSchema = z.object({
  email: z.string().email('Informe um e-mail válido'),
})

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, register } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [isResetting, setIsResetting] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/'

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '' },
  })

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', password: '' },
  })

  const resetForm = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    mode: 'onTouched',
    defaultValues: { email: '' },
  })

  async function onLogin(values: z.infer<typeof loginSchema>) {
    try {
      await login(values.email, values.password)
      toast.success('Login realizado com sucesso no TESS REA!')
      navigate(from, { replace: true })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'E-mail ou senha incorretos'
      toast.error(`Falha na autenticação: ${msg}`)
    }
  }

  async function onRegister(values: z.infer<typeof registerSchema>) {
    try {
      await register(values.email, values.password, values.name)
      toast.success('Conta TESS criada com sucesso!')
      navigate(from, { replace: true })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao cadastrar analista'
      toast.error(`Falha no cadastro: ${msg}`)
    }
  }

  async function onReset(values: z.infer<typeof resetSchema>) {
    try {
      await authService.requestPasswordReset(values.email)
      setResetSent(true)
      toast.success('Link de recuperação enviado para o e-mail informado!')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao solicitar recuperação'
      toast.error(`Aviso: ${msg}`)
    }
  }

  return (
    <div className="flex min-h-[85vh] items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md border-border shadow-lg">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck className="h-7 w-7" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Grupo TESS — REA</CardTitle>
          <CardDescription>Sistema de Arquitetura e Gestão de Engenharia Reversa</CardDescription>
        </CardHeader>

        <CardContent>
          {!isResetting ? (
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="login">Entrar</TabsTrigger>
                <TabsTrigger value="register">Cadastrar Analista</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <Form {...loginForm}>
                  <form
                    noValidate
                    onSubmit={(e) =>
                      loginForm.formState.isSubmitting
                        ? e.preventDefault()
                        : loginForm.handleSubmit(onLogin)(e)
                    }
                    className="space-y-4"
                  >
                    <FormField
                      control={loginForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>E-mail institucional</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              autoComplete="username"
                              placeholder="analista@tess.com.br"
                              required
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center justify-between">
                            <FormLabel>Senha de acesso</FormLabel>
                            <Button
                              type="button"
                              variant="link"
                              className="px-0 text-xs text-muted-foreground h-auto font-normal"
                              onClick={() => setIsResetting(true)}
                            >
                              Esqueceu a senha?
                            </Button>
                          </div>
                          <div className="relative">
                            <FormControl>
                              <Input
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                className="pr-10"
                                required
                                {...field}
                              />
                            </FormControl>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute right-0 top-0 h-10 w-10 text-muted-foreground"
                              aria-label={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                              aria-pressed={showPassword}
                              onClick={() => setShowPassword((v) => !v)}
                            >
                              {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="w-full mt-2"
                      aria-disabled={loginForm.formState.isSubmitting}
                    >
                      {loginForm.formState.isSubmitting && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                      )}
                      {loginForm.formState.isSubmitting ? 'Autenticando…' : 'Acessar Sistema TESS'}
                    </Button>
                  </form>
                </Form>
              </TabsContent>

              <TabsContent value="register">
                <Form {...registerForm}>
                  <form
                    noValidate
                    onSubmit={(e) =>
                      registerForm.formState.isSubmitting
                        ? e.preventDefault()
                        : registerForm.handleSubmit(onRegister)(e)
                    }
                    className="space-y-4"
                  >
                    <FormField
                      control={registerForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nome do analista / engenheiro</FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              autoComplete="name"
                              placeholder="Ex: Carlos Mendes"
                              required
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={registerForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>E-mail institucional</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              autoComplete="username"
                              placeholder="analista@tess.com.br"
                              required
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={registerForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Criar senha segura</FormLabel>
                          <div className="relative">
                            <FormControl>
                              <Input
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                className="pr-10"
                                placeholder="Mínimo 8 caracteres"
                                required
                                {...field}
                              />
                            </FormControl>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute right-0 top-0 h-10 w-10 text-muted-foreground"
                              aria-label={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                              aria-pressed={showPassword}
                              onClick={() => setShowPassword((v) => !v)}
                            >
                              {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="w-full mt-2"
                      aria-disabled={registerForm.formState.isSubmitting}
                    >
                      {registerForm.formState.isSubmitting && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                      )}
                      {registerForm.formState.isSubmitting
                        ? 'Registrando…'
                        : 'Criar Conta de Analista'}
                    </Button>
                  </form>
                </Form>
              </TabsContent>
            </Tabs>
          ) : (
            <div className="space-y-4">
              <div className="text-center space-y-1">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/10 text-amber-500">
                  <KeyRound className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold">Recuperação de Senha</h3>
                <p className="text-xs text-muted-foreground">
                  Enviaremos instruções de redefinição para seu e-mail cadastrado.
                </p>
              </div>

              {resetSent ? (
                <div className="rounded-lg bg-emerald-500/10 p-4 text-center text-sm text-emerald-600 dark:text-emerald-400">
                  <p className="font-medium">E-mail de recuperação enviado!</p>
                  <p className="text-xs mt-1 text-muted-foreground">
                    Verifique sua caixa de entrada e siga o link para redefinir sua senha.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-4 w-full"
                    onClick={() => {
                      setIsResetting(false)
                      setResetSent(false)
                    }}
                  >
                    Voltar para o Login
                  </Button>
                </div>
              ) : (
                <Form {...resetForm}>
                  <form
                    noValidate
                    onSubmit={(e) =>
                      resetForm.formState.isSubmitting
                        ? e.preventDefault()
                        : resetForm.handleSubmit(onReset)(e)
                    }
                    className="space-y-4"
                  >
                    <FormField
                      control={resetForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>E-mail cadastrado</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              autoComplete="email"
                              placeholder="analista@tess.com.br"
                              required
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="w-1/2"
                        onClick={() => setIsResetting(false)}
                      >
                        Cancelar
                      </Button>
                      <Button
                        type="submit"
                        className="w-1/2"
                        aria-disabled={resetForm.formState.isSubmitting}
                      >
                        {resetForm.formState.isSubmitting ? 'Enviando…' : 'Enviar Link'}
                      </Button>
                    </div>
                  </form>
                </Form>
              )}
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-col gap-2 text-center text-xs text-muted-foreground border-t pt-4">
          <p>
            Regra de ouro:{' '}
            <strong className="text-foreground">Nunca editar o alvo original.</strong>
          </p>
          <Link to="/" className="text-primary hover:underline">
            Ir para a Visão Institucional
          </Link>
        </CardFooter>
      </Card>
    </div>
  )
}
