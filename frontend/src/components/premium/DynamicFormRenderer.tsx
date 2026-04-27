import * as React from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { cn } from '../../lib/utils';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '../ui/form';
import { Input } from '../ui/input';
import { Switch } from '../ui/switch';
import { Select, type SelectOption } from '../ui/select';
import { PremiumBentoGrid } from './PremiumBentoGrid';

type OptionType = 'text' | 'number' | 'boolean' | 'select';

export type AdminOption = {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  value: unknown;
  category: string;
  type: OptionType;
};

type DynamicField = {
  option: AdminOption;
  fieldKey: string;
};

function safeSlug(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function makeFieldKey(option: AdminOption, index: number) {
  const idPart = option._id ?? option.id;
  const base = idPart ? String(idPart) : `${option.category}.${option.name}`;
  const slug = safeSlug(base);
  return `opt_${index}_${slug}`;
}

function coerceBooleanValue(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase();
    if (v === 'true' || v === '1' || v === 'yes' || v === 'on') return true;
    if (v === 'false' || v === '0' || v === 'no' || v === 'off') return false;
  }
  return Boolean(value);
}

function parseDelimitedList(raw: string) {
  return raw
    .split(/[,|]/g)
    .map((s) => s.trim())
    .filter(Boolean);
}

function extractSelectChoices(option: AdminOption): string[] {
  // Prefer explicit choice arrays if the backend sends them.
  // (Your spec only guarantees `value`, but this stays robust.)
  const anyOpt = option as any;
  const fromArray =
    (Array.isArray(anyOpt.choices) && anyOpt.choices) ||
    (Array.isArray(anyOpt.allowedValues) && anyOpt.allowedValues) ||
    (Array.isArray(anyOpt.options) && anyOpt.options);

  if (fromArray) return fromArray.map(String).filter(Boolean);

  const description = String(option.description ?? '');
  const descMatch = description.match(/choices?\s*[:=]\s*([^\n\r]+)/i);
  if (descMatch?.[1]) {
    const list = parseDelimitedList(descMatch[1]);
    if (list.length > 0) return list;
  }

  // Fallback: if the `value` contains delimiters, treat it as an allowed list.
  if (typeof option.value === 'string') {
    const v = option.value.trim();
    if (v.includes(',') || v.includes('|')) {
      const list = parseDelimitedList(v);
      if (list.length > 0) return list;
    }
    if (v.length > 0) return [v];
  }

  return [String(option.value)];
}

function zodEnumFromStrings(values: string[]) {
  if (values.length === 0) return z.string();
  if (values.length === 1) return z.literal(values[0]);
  return z.enum(values as [string, ...string]);
}

export type DynamicFormRendererProps = {
  initialCategory?: string | null;
  className?: string;
};

export function DynamicFormRenderer({
  initialCategory = null,
  className,
}: DynamicFormRendererProps) {
  const [options, setOptions] = React.useState<AdminOption[] | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  const fetchOptions = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/admin/options');
      if (!Array.isArray(data)) {
        throw new Error('Invalid response: expected an array');
      }
      setOptions(data as AdminOption[]);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to fetch options';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchOptions();
  }, [fetchOptions]);

  const categories = React.useMemo(() => {
    if (!options) return [];
    const ordered = new Map<string, true>();
    for (const opt of options) ordered.set(opt.category, true);
    return Array.from(ordered.keys());
  }, [options]);

  const fieldList: DynamicField[] = React.useMemo(() => {
    if (!options) return [];
    return options.map((option, index) => ({
      option,
      fieldKey: makeFieldKey(option, index),
    }));
  }, [options]);

  const initialTabValue = React.useMemo(() => {
    if (!options || categories.length === 0) return '';
    const candidate = initialCategory ?? '';
    return categories.includes(candidate) ? candidate : categories[0];
  }, [categories, initialCategory, options]);

  const schema = React.useMemo(() => {
    if (!options) return null;
    const shape: Record<string, z.ZodTypeAny> = {};

    for (const f of fieldList) {
      const opt = f.option;
      switch (opt.type) {
        case 'boolean': {
          shape[f.fieldKey] = z.coerce.boolean();
          break;
        }
        case 'number': {
          shape[f.fieldKey] = z.coerce.number();
          break;
        }
        case 'select': {
          const choices = extractSelectChoices(opt);
          const current = String(opt.value ?? '');
          const normalizedChoices = choices.includes(current)
            ? choices
            : [...choices, current].filter(Boolean);
          shape[f.fieldKey] = zodEnumFromStrings(normalizedChoices);
          break;
        }
        case 'text':
        default: {
          shape[f.fieldKey] = z.string();
          break;
        }
      }
    }

    return z.object(shape);
  }, [fieldList, options]);

  const defaultValues = React.useMemo(() => {
    if (!options) return {};
    const values: Record<string, unknown> = {};
    for (const f of fieldList) {
      const opt = f.option;
      switch (opt.type) {
        case 'boolean':
          values[f.fieldKey] = coerceBooleanValue(opt.value);
          break;
        case 'number':
          // Use raw value; `z.coerce.number()` will handle conversion.
          values[f.fieldKey] = opt.value === null || opt.value === undefined ? '' : String(opt.value);
          break;
        case 'select':
        case 'text':
        default:
          values[f.fieldKey] = opt.value === null || opt.value === undefined ? '' : String(opt.value);
          break;
      }
    }
    return values;
  }, [fieldList, options]);

  const form = useForm({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver((schema ?? z.object({})) as any),
    defaultValues,
    mode: 'onChange',
  } as any);

  // When API data arrives, we need the resolver + defaults to update.
  // RHF keeps the initial resolver, so we update it explicitly and then reset values.
  React.useEffect(() => {
    if (!schema) return;
    form.reset(defaultValues);
    (form.control as any)._options.resolver = zodResolver(schema as any);
  }, [defaultValues, form, schema]);

  const onSubmit = form.handleSubmit(async (values: Record<string, unknown>) => {
    setSaveError(null);
    setSaveSuccess(null);
    if (!options) return;

    const updates = fieldList.map((f) => {
      const id = f.option._id ?? f.option.id;
      return {
        id,
        option: f.option,
        value: values[f.fieldKey],
      };
    });

    const missingIds = updates.filter((u) => !u.id);
    if (missingIds.length > 0) {
      setSaveError('Cannot save: one or more options are missing `_id`.');
      return;
    }

    setSaving(true);
    try {
      const results = await Promise.allSettled(
        updates.map((u) =>
          api.put(`/admin/options/${u.id}`, {
            name: u.option.name,
            description: u.option.description,
            value: u.value,
            category: u.option.category,
            type: u.option.type,
          }),
        ),
      );

      const rejected = results.filter((r) => r.status === 'rejected');
      if (rejected.length > 0) {
        const first = rejected[0] as PromiseRejectedResult;
        const msg = (first.reason as any)?.response?.data?.message ?? (first.reason as any)?.message ?? 'Save failed';
        throw new Error(msg);
      }

      setSaveSuccess('Settings saved successfully.');
      await fetchOptions();
      // Intentionally keep the current tab active; RHF defaults will update after refetch.
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to save settings';
      setSaveError(message);
    } finally {
      setSaving(false);
    }
  });

  if (loading) {
    return (
      <div className={cn('mt-6', className)}>
        <div className="col-span-12 card p-6">Loading settings…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn('mt-6', className)}>
        <div className="rounded-2xl border border-[color:var(--premium-border)] bg-[color:var(--premium-surface)] p-6 text-[color:var(--premium-text-secondary)]">
          {error}
        </div>
      </div>
    );
  }

  if (!options || categories.length === 0) {
    return (
      <div className={cn('mt-6', className)}>
        <div className="rounded-2xl border border-[color:var(--premium-border)] bg-[color:var(--premium-surface)] p-6 text-[color:var(--premium-text-secondary)]">
          No settings found.
        </div>
      </div>
    );
  }

  return (
    <div className={cn(className)}>
      <Form {...form}>
        <form onSubmit={onSubmit} className="w-full">
          <Tabs defaultValue={initialTabValue}>
            <TabsList>
              {categories.map((cat) => (
                <TabsTrigger key={cat} value={cat}>
                  {cat}
                </TabsTrigger>
              ))}
            </TabsList>

            {categories.map((cat) => {
              const catFields = fieldList.filter((f) => f.option.category === cat);
              return (
                <TabsContent key={cat} value={cat}>
                  <PremiumBentoGrid>
                    {catFields.map((f) => {
                      const opt = f.option;
                      const label = opt.name;

                      return (
                        <FormField
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          key={f.fieldKey}
                          control={(form as any).control}
                          name={f.fieldKey as any}
                          render={({ field }) => {
                            const valueType = opt.type;

                            return (
                              <FormItem className="col-span-12 md:col-span-6 lg:col-span-4">
                                <FormLabel className="text-left">{label}</FormLabel>
                                <FormControl>
                                  {valueType === 'boolean' ? (
                                    <Switch
                                      checked={Boolean(field.value)}
                                      onCheckedChange={(checked) => field.onChange(checked)}
                                      disabled={saving}
                                    />
                                  ) : valueType === 'number' ? (
                                    <Input
                                      type="number"
                                      inputMode="numeric"
                                      {...field}
                                      disabled={saving}
                                    />
                                  ) : valueType === 'select' ? (
                                    (() => {
                                      const choices = extractSelectChoices(opt);
                                      const current = String(opt.value ?? '');
                                      const normalizedChoices = choices.includes(current)
                                        ? choices
                                        : [...choices, current].filter(Boolean);
                                      const selectOptions: SelectOption[] = normalizedChoices.map((c) => ({
                                        value: c,
                                        label: c,
                                      }));

                                      return (
                                        <Select
                                          value={String(field.value ?? '')}
                                          options={selectOptions}
                                          onValueChange={(next) => field.onChange(next)}
                                          disabled={saving}
                                        />
                                      );
                                    })()
                                  ) : (
                                    <Input {...field} disabled={saving} />
                                  )}
                                </FormControl>
                                {opt.description ? (
                                  <FormDescription>{opt.description}</FormDescription>
                                ) : null}
                                <FormMessage />
                              </FormItem>
                            );
                          }}
                        />
                      );
                    })}
                  </PremiumBentoGrid>
                </TabsContent>
              );
            })}
          </Tabs>

          {(saveError || saveSuccess) && (
            <div className="mt-6">
              {saveError ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                  {saveError}
                </div>
              ) : (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                  {saveSuccess}
                </div>
              )}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[color:var(--premium-primary)] px-6 py-2.5 text-sm font-semibold text-[color:var(--premium-primary-foreground)] shadow-[0_12px_30px_-12px_var(--premium-primary)] hover:opacity-95 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Form>
    </div>
  );
}

