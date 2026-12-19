import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  type LucideIcon,
  TriangleAlertIcon,
} from 'lucide-react'
import type { JSX, ReactNode } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

type MessageKind = 'error' | 'success' | 'info' | 'warning'

type MessageStyle = {
  Icon: LucideIcon
  role: 'alert' | 'status'
  variant: 'default' | 'destructive'
}

type MessageAlertProps = {
  kind: MessageKind
  title: string
  children?: ReactNode
}

const messageStyles: Record<MessageKind, MessageStyle> = {
  error: {
    Icon: CircleAlertIcon,
    role: 'alert',
    variant: 'destructive',
  },
  success: {
    Icon: CircleCheckIcon,
    role: 'alert',
    variant: 'default',
  },
  info: {
    Icon: InfoIcon,
    role: 'status',
    variant: 'default',
  },
  warning: {
    Icon: TriangleAlertIcon,
    role: 'status',
    variant: 'default',
  },
}

export function MessageAlert({ kind, title, children }: MessageAlertProps): JSX.Element {
  const { Icon, role, variant } = messageStyles[kind]

  return (
    <Alert role={role} variant={variant}>
      <Icon />
      <AlertTitle>{title}</AlertTitle>
      {children && <AlertDescription>{children}</AlertDescription>}
    </Alert>
  )
}
