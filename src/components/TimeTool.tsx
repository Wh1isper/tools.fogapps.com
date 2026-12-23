import { useMemo, useState } from 'react';
import { interpolate } from '../i18n/locale';
import type { CommonMessages } from '../i18n/workbenches/core/types';
import { convertTime, describeInstant, nextCron } from '../lib/time';
import type { TimeKind } from '../lib/time';
import type { ToolViewProps } from '../tools/views';
import { CopyButton } from './CopyButton';
import { PixelCombobox, PixelSelect } from './PixelControls';

const inputClass = 'neo-input w-full rounded-sm px-3 py-2 font-mono text-sm';
const buttonClass = 'neo-btn-sm bg-white px-3 py-2 text-sm font-bold';
const zones =
  typeof Intl.supportedValuesOf === 'function'
    ? ['UTC', ...Intl.supportedValuesOf('timeZone').filter((zone) => zone !== 'UTC')]
    : [
        'UTC',
        'Asia/Shanghai',
        'America/New_York',
        'America/Los_Angeles',
        'Europe/London',
        'Asia/Tokyo',
      ];

function TimeField({
  label,
  value,
  common,
}: {
  label: string;
  value: string;
  common: CommonMessages;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="min-w-0 break-all">
        <dt className="font-bold">{label}</dt>
        <dd dir="ltr">{value}</dd>
      </div>
      <CopyButton
        text={value}
        messages={common}
        label={interpolate(common.copyItem, { item: label })}
      />
    </div>
  );
}

export default function TimeTool({ messages }: ToolViewProps) {
  const m = messages.workbenches.time;
  const common = messages.workbenches.common;
  const [zone, setZone] = useState(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  );
  const [kind, setKind] = useState<TimeKind>('seconds');
  const [value, setValue] = useState('0');
  const [cron, setCron] = useState('0 9 * * 1-5');
  const [schedule, setSchedule] = useState<{
    values: string[];
    error: boolean;
  } | null>(null);

  const result = useMemo(() => {
    try {
      return { data: convertTime(value, kind, zone), error: false };
    } catch {
      return { data: null, error: !!value.trim() };
    }
  }, [value, kind, zone]);

  const setNow = () => {
    setKind('milliseconds');
    setValue(String(Date.now()));
  };

  const output = result.data?.instants.map((v) => describeInstant(v, zone)) ?? [];

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{m.title}</h1>
        <p className="mt-2 text-sm text-ink-muted">{m.subtitle}</p>
      </header>
      <section
        className="neo-panel space-y-4 bg-mist-panel p-4 sm:p-6"
        aria-labelledby="time-converter"
      >
        <h2 id="time-converter" className="text-xl font-black">
          {m.converterTitle}
        </h2>
        <div className="space-y-1 font-bold">
          <label htmlFor="time-zone-input" className="block">
            {m.zoneLabel}
          </label>
          <PixelCombobox
            id="time-zone-input"
            value={zone}
            onChange={(next) => {
              setZone(next);
              setSchedule(null);
            }}
            options={zones}
            placeholder="Asia/Shanghai"
            toggleAriaLabel={m.zoneToggle}
            emptyText={m.zoneEmpty}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-[14rem_1fr]">
          <div className="min-w-0 space-y-1 font-bold">
            <label htmlFor="time-input-kind" className="block">
              {m.inputTypeLabel}
            </label>
            <PixelSelect
              id="time-input-kind"
              value={kind}
              onValueChange={setKind}
              options={[
                { value: 'seconds', label: m.inputTypes.seconds },
                { value: 'milliseconds', label: m.inputTypes.milliseconds },
                { value: 'iso', label: m.inputTypes.iso },
                { value: 'local', label: m.inputTypes.local },
              ]}
              className="h-10 w-full font-mono text-sm font-normal"
            />
          </div>
          <label className="block space-y-1 font-bold">
            {m.valueLabel}
            <input
              dir="ltr"
              className={inputClass}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={
                kind === 'local'
                  ? '2024-11-03T01:30'
                  : kind === 'iso'
                    ? '2024-01-01T00:00:00Z'
                    : '0'
              }
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" className={buttonClass} onClick={setNow}>
            {m.nowButton}
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              setKind('local');
              setZone('America/New_York');
              setValue('2024-11-03T01:30');
              setSchedule(null);
            }}
          >
            {m.dstExampleButton}
          </button>
          <button type="button" className={buttonClass} onClick={() => setValue('')}>
            {common.clear}
          </button>
        </div>
        <div aria-live="polite" className="space-y-3">
          {result.error && <p className="font-semibold text-red-700">{m.invalidError}</p>}
          {result.data?.warning === 'gap' && (
            <p className="font-semibold text-red-700">{m.dstGapWarning}</p>
          )}
          {result.data?.warning === 'ambiguous' && (
            <p className="font-semibold text-amber-800">{m.dstAmbiguousWarning}</p>
          )}
          {output.map((item, i) => (
            <div key={item.iso} className="border-2 border-ink bg-white p-3">
              <div className="mb-2">
                <strong>
                  {output.length > 1
                    ? interpolate(m.optionNumber, { index: i + 1 })
                    : m.resultTitle}
                </strong>
              </div>
              <dl className="grid gap-3 font-mono text-sm">
                <TimeField label={m.fields.isoUtc} value={item.iso} common={common} />
                <TimeField label={m.fields.seconds} value={item.seconds} common={common} />
                <TimeField label={m.fields.milliseconds} value={item.milliseconds} common={common} />
                <TimeField label={m.fields.selectedZone} value={item.local} common={common} />
              </dl>
            </div>
          ))}
        </div>
      </section>
      <section
        className="neo-panel space-y-4 bg-mint-soft p-4 sm:p-6"
        aria-labelledby="cron-title"
      >
        <h2 id="cron-title" className="text-xl font-black">
          {m.cronTitle}
        </h2>
        <p className="text-sm text-ink-muted">{m.cronHelp1}</p>
        <p className="text-sm text-ink-muted">{m.cronHelp2}</p>
        <label className="block space-y-1 font-bold">
          {m.cronLabel}
          <input
            dir="ltr"
            className={inputClass}
            value={cron}
            onChange={(e) => {
              setCron(e.target.value);
              setSchedule(null);
            }}
          />
        </label>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className={`${buttonClass} !bg-mint`}
            onClick={() => {
              try {
                setSchedule({
                  values: nextCron(cron, zone, new Date()),
                  error: false,
                });
              } catch {
                setSchedule({ values: [], error: true });
              }
            }}
          >
            {m.nextFiveButton}
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              setCron('0 9 * * 1-5');
              setSchedule(null);
            }}
          >
            {common.sample}
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              setCron('');
              setSchedule(null);
            }}
          >
            {common.clear}
          </button>
        </div>
        <div aria-live="polite">
          {schedule?.error && <p className="font-semibold text-red-700">{m.cronError}</p>}
          {!!schedule?.values.length && (
            <>
              <p className="mb-2 font-bold">{m.nextOccurrencesTitle}</p>
              <ol
                dir="ltr"
                className="list-inside list-decimal space-y-1 break-all font-mono text-sm"
              >
                {schedule.values.map((v) => (
                  <li key={v}>
                    {describeInstant(v, zone).local}{' '}
                    <span className="text-ink-muted">({v})</span>
                  </li>
                ))}
              </ol>
              <div className="mt-3">
                <CopyButton
                  text={schedule.values.map((v) => describeInstant(v, zone).local).join('\n')}
                  messages={common}
                />
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
