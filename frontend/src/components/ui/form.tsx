import * as React from 'react';
import {
  Controller,
  FormProvider,
  useFormContext,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import { cn } from '../../lib/utils';

export function Form({ ...props }: React.PropsWithChildren<Record<string, unknown>>) {
  // In shadcn/ui, `Form` is simply a `FormProvider`.
  // We keep the signature flexible to avoid tight generics across dynamic schemas.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <FormProvider {...(props as any)} />;
}

type FormFieldContextValue = { name: string };
const FormFieldContext = React.createContext<FormFieldContextValue | null>(null);

export function useFormField() {
  const ctx = React.useContext(FormFieldContext);
  if (!ctx) throw new Error('FormField context missing');
  return ctx;
}

export function FormField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control,
  name,
  render,
}: {
  control: Control<TFieldValues>;
  name: TName;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  render: (props: any) => React.ReactNode;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={(controllerRenderProps) => (
        <FormFieldContext.Provider value={{ name: String(name) }}>
          {render(controllerRenderProps)}
        </FormFieldContext.Provider>
      )}
    />
  );
}

export function FormItem({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('space-y-2', className)} {...props} />
  );
}

export function FormLabel({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn('block text-sm font-semibold text-[color:var(--premium-text-primary)] text-left', className)}
      {...props}
    />
  );
}

export function FormControl({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('w-full', className)} {...props} />;
}

export function FormDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn('text-xs leading-relaxed text-[color:var(--premium-text-secondary)]', className)} {...props} />
  );
}

export function FormMessage({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  const { getFieldState } = useFormContext();
  const { name } = useFormField();
  const fieldState = getFieldState(name, null);
  const message = fieldState.error?.message;
  if (!message) return null;
  return (
    <p className={cn('text-xs text-[color:var(--premium-danger)]', className)} {...props}>
      {String(message)}
    </p>
  );
}

