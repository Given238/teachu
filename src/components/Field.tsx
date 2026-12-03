import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { cn } from '../lib/cn'

const control =
  'min-h-11 rounded-[14px] border border-line-strong bg-white px-3.5 font-normal text-ink placeholder:text-[#7A6470]'

function Label({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <label className={cn('flex flex-col gap-1.5 text-[13px] font-semibold', className)}>
      {label}
      {children}
    </label>
  )
}

export function TextField({
  label,
  className,
  ...rest
}: { label: string; className?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Label label={label} className={className}>
      <input className={control} {...rest} />
    </Label>
  )
}

export function SelectField({
  label,
  className,
  children,
  ...rest
}: { label: string; className?: string; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Label label={label} className={className}>
      <select className={control} {...rest}>
        {children}
      </select>
    </Label>
  )
}

export function TextAreaField({
  label,
  className,
  ...rest
}: { label: string; className?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Label label={label} className={className}>
      <textarea className={cn(control, 'resize-y py-2.5')} {...rest} />
    </Label>
  )
}
