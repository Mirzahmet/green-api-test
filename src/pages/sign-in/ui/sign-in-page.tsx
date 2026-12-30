import { Send } from 'lucide-react'
import { SignInForm } from '@/features/auth-by-credentials'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'

export const SignInPage = () => (
  <main className="flex min-h-full items-center justify-center bg-chat-background p-4">
    <Card className="w-full max-w-sm">
      <CardHeader className="items-center text-center">
        <div className="mx-auto mb-2 flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Send className="size-7" />
        </div>
        <CardTitle className="text-xl">Telegram через GREEN-API</CardTitle>
        <CardDescription>
          Введите данные инстанса из{' '}
          <a
            href="https://console.green-api.com"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline-offset-4 hover:underline"
          >
            личного кабинета GREEN-API
          </a>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SignInForm />
      </CardContent>
    </Card>
  </main>
)
