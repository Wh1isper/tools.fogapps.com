import { useMemo, useState } from 'react';
import type { Locale } from '../i18n/locale';
import { convertTime, describeInstant, nextCron } from '../lib/time';
import type { TimeKind } from '../lib/time';
import { CopyButton } from './CopyButton';
import { PixelCombobox, PixelSelect } from './PixelControls';

const inputClass = 'neo-input w-full rounded-sm px-3 py-2 font-mono text-sm';
const buttonClass = 'neo-btn-sm bg-white px-3 py-2 text-sm font-bold';
const zones =
  typeof Intl.supportedValuesOf === 'function'
    ? [
        'UTC',
        ...Intl.supportedValuesOf('timeZone').filter((zone) => zone !== 'UTC'),
      ]
    : [
        'UTC',
        'Asia/Shanghai',
        'America/New_York',
        'America/Los_Angeles',
        'Europe/London',
        'Asia/Tokyo',
      ];

function TimeField({
  en,
  zh,
  value,
  locale,
}: {
  en: string;
  zh: string;
  value: string;
  locale: Locale;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="min-w-0 break-all">
        <dt className="font-bold">{locale === 'zh' ? zh : en}</dt>
        <dd>{value}</dd>
      </div>
      <CopyButton
        text={value}
        locale={locale}
        enLabel={`Copy ${en}`}
        zhLabel={`复制${zh}`}
      />
    </div>
  );
}

export default function TimeTool({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  const t = (en: string, chinese: string) => (zh ? chinese : en);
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
  const output =
    result.data?.instants.map((v) => describeInstant(v, zone)) ?? [];
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          {t('Time converter & cron', '时间转换与 Cron')}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          {t(
            'Convert instants and explore schedules locally in your browser.',
            '在浏览器本地转换时间并查看计划。',
          )}
        </p>
      </header>
      <section
        className="neo-panel space-y-4 bg-mist-panel p-4 sm:p-6"
        aria-labelledby="time-converter"
      >
        <h2 id="time-converter" className="text-xl font-black">
          {t('Time converter', '时间转换')}
        </h2>
        <div className="space-y-1 font-bold">
          <label htmlFor="time-zone-input" className="block">
            {t('IANA time zone', 'IANA 时区')}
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
            toggleAriaLabel={t('Show time zone suggestions', '展开时区建议')}
            emptyText={t('No matching IANA time zone', '未匹配到预设 IANA 时区')}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-[14rem_1fr]">
          <div className="min-w-0 space-y-1 font-bold">
            <label htmlFor="time-input-kind" className="block">
              {t('Input type', '输入类型')}
            </label>
            <PixelSelect
              id="time-input-kind"
              value={kind}
              onValueChange={setKind}
              options={[
                { value: 'seconds', label: t('Unix seconds', 'Unix 秒') },
                { value: 'milliseconds', label: t('Unix milliseconds', 'Unix 毫秒') },
                { value: 'iso', label: t('ISO 8601 with offset', '带偏移量的 ISO 8601') },
                { value: 'local', label: t('Local date and time', '本地日期与时间') },
              ]}
              className="h-10 w-full font-mono text-sm font-normal"
            />
          </div>
          <label className="block space-y-1 font-bold">
            {t('Value', '输入值')}
            <input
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
            {t('Now', '当前时间')}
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
            {t('DST example', '夏令时示例')}
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => setValue('')}
          >
            {t('Clear', '清空')}
          </button>
        </div>
        <div aria-live="polite" className="space-y-3">
          {result.error && (
            <p className="font-semibold text-red-700">
              {t(
                'Invalid value or time zone. ISO input requires an offset; Unix seconds support up to 9 decimal places, milliseconds up to 6.',
                '输入值或时区无效。ISO 输入须带时区偏移；Unix 秒最多 9 位小数，毫秒最多 6 位。',
              )}
            </p>
          )}
          {result.data?.warning === 'gap' && (
            <p className="font-semibold text-red-700">
              {t(
                'This local time does not exist because the clock jumps forward. Choose another time.',
                '时钟向前跳跃，此本地时间不存在。请选择其他时间。',
              )}
            </p>
          )}
          {result.data?.warning === 'ambiguous' && (
            <p className="font-semibold text-amber-800">
              {t(
                'This local time occurs twice when the clock moves back. Both instants are shown.',
                '时钟回拨时此本地时间出现两次，以下显示两个时间点。',
              )}
            </p>
          )}
          {output.map((item, i) => (
            <div key={item.iso} className="border-2 border-ink bg-white p-3">
              <div className="mb-2">
                <strong>
                  {output.length > 1
                    ? `${t('Option', '选项')} ${i + 1}`
                    : t('Result', '结果')}
                </strong>
              </div>
              <dl className="grid gap-3 font-mono text-sm">
                <TimeField
                  en="ISO UTC"
                  zh="ISO UTC"
                  value={item.iso}
                  locale={locale}
                />
                <TimeField
                  en="Unix seconds"
                  zh="Unix 秒"
                  value={item.seconds}
                  locale={locale}
                />
                <TimeField
                  en="Unix milliseconds"
                  zh="Unix 毫秒"
                  value={item.milliseconds}
                  locale={locale}
                />
                <TimeField
                  en="Selected zone"
                  zh="所选时区"
                  value={item.local}
                  locale={locale}
                />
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
          {t('Cron explorer', 'Cron 计划')}
        </h2>
        <p className="text-sm text-ink-muted">
          {t(
            'Five fields: minute (0–59), hour (0–23), day of month (1–31), month (1–12), day of week (0–7, Sunday 0 or 7). Lists, ranges and steps are supported.',
            '五个字段：分钟（0–59）、小时（0–23）、月中的日（1–31）、月份（1–12）、星期（0–7，周日为 0 或 7）。支持列表、范围和步长。',
          )}
        </p>
        <p className="text-sm text-ink-muted">
          {t(
            'When both day fields are restricted, either field can match. Occurrences follow the parser’s daylight-saving rules.',
            '当两个日期字段均受限时，任一字段匹配即可。出现时间遵循解析器的夏令时规则。',
          )}
        </p>
        <label className="block space-y-1 font-bold">
          {t('Cron expression', 'Cron 表达式')}
          <input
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
            {t('Next five', '未来五次')}
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              setCron('0 9 * * 1-5');
              setSchedule(null);
            }}
          >
            {t('Sample', '示例')}
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              setCron('');
              setSchedule(null);
            }}
          >
            {t('Clear', '清空')}
          </button>
        </div>
        <div aria-live="polite">
          {schedule?.error && (
            <p className="font-semibold text-red-700">
              {t(
                'Invalid expression, time zone, or no occurrence found within the search range.',
                '表达式或时区无效，或在搜索范围内没有找到执行时间。',
              )}
            </p>
          )}
          {!!schedule?.values.length && (
            <>
              <p className="mb-2 font-bold">
                {t(
                  'Next occurrences in the selected zone',
                  '所选时区的下次执行时间',
                )}
              </p>
              <ol className="list-inside list-decimal space-y-1 break-all font-mono text-sm">
                {schedule.values.map((v) => (
                  <li key={v}>
                    {describeInstant(v, zone).local}{' '}
                    <span className="text-ink-muted">({v})</span>
                  </li>
                ))}
              </ol>
              <div className="mt-3">
                <CopyButton
                  text={schedule.values
                    .map((v) => describeInstant(v, zone).local)
                    .join('\n')}
                  locale={locale}
                />
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
