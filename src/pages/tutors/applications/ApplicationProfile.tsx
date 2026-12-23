import {
  ExportOutlined,
  FileTextOutlined,
  LoadingOutlined,
} from '@ant-design/icons';
import { useIntl } from '@umijs/max';
import { Image, Tag } from 'antd';
import { type ReactNode, useState } from 'react';
import type { ApplicationDetail } from '@/types/tutor-applications';
import ApplicationStatusTag from './ApplicationStatusTag';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-solid border-neutral-200 pt-5">
      <h3 className="mb-4 text-base font-semibold">{title}</h3>
      <dl className="m-0 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
        {children}
      </dl>
    </section>
  );
}

function Field({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={wide ? 'col-span-full' : undefined}>
      <dt className="mb-1 text-sm text-neutral-500">{label}</dt>
      <dd className="m-0 whitespace-pre-wrap leading-6">{children}</dd>
    </div>
  );
}

function Certificate({ url, label }: { url: string; label: string }) {
  // 签名链接没有扩展名。PDF 或缩略图加载失败时保留原文件入口。
  const [preview, setPreview] = useState(true);
  return (
    <div className="flex flex-col gap-2">
      {preview ? (
        <Image
          width={144}
          height={96}
          styles={{ image: { objectFit: 'contain', borderRadius: 8 } }}
          src={url}
          alt={label}
          onError={() => setPreview(false)}
        />
      ) : null}
      <a
        className="inline-flex items-center gap-2"
        href={url}
        target="_blank"
        rel="noreferrer"
      >
        <FileTextOutlined />
        {label}
        <ExportOutlined />
      </a>
    </div>
  );
}

export default function ApplicationProfile({
  data,
}: {
  data: ApplicationDetail;
}) {
  const { formatMessage, locale } = useIntl();
  const t = (key: string) => formatMessage({ id: `applications.${key}` });
  const { profile, previews } = data;
  return (
    <div className="flex flex-col gap-6 [overflow-wrap:anywhere]">
      <header className="flex items-center gap-4">
        <div className="shrink-0 overflow-hidden rounded-xl leading-none">
          <Image
            width={88}
            height={88}
            styles={{ image: { objectFit: 'cover' } }}
            placeholder={
              <div className="flex h-full items-center justify-center bg-neutral-100 text-xl">
                <LoadingOutlined />
              </div>
            }
            src={previews.avatar_url}
            alt={t('avatar')}
          />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="m-0 text-xl font-semibold">{profile.name}</h2>
            <ApplicationStatusTag status={data.status} />
          </div>
          <div className="my-1">
            {formatMessage(
              { id: 'applications.years' },
              { years: profile.teaching_years },
            )}{' '}
            · {profile.languages.join(' / ')}
          </div>
          <div className="text-sm text-neutral-500">
            {t('submitted_at')}{' '}
            {new Date(data.submitted_at).toLocaleString(locale)}
            {data.withdrawn_at && (
              <div>
                {t('withdrawn_at')}{' '}
                {new Date(data.withdrawn_at).toLocaleString(locale)}
              </div>
            )}
          </div>
        </div>
      </header>
      {data.reviewed_at && (
        <Section title={t('history')}>
          {data.rejection_reason && (
            <Field wide label={t('reason')}>
              <span className="text-red-700">{data.rejection_reason}</span>
            </Field>
          )}
          <Field label={t('reviewed_at')}>
            {new Date(data.reviewed_at).toLocaleString(locale)}
          </Field>
          <Field label={t('reviewer')}>{data.reviewer_id}</Field>
        </Section>
      )}
      <Section title={t('personal')}>
        {(['real_name', 'contact', 'nationality', 'time_zone'] as const).map(
          (key) => (
            <Field key={key} label={t(key)}>
              {profile[key]}
            </Field>
          ),
        )}
      </Section>
      <Section title={t('background')}>
        <Field label={t('education')}>{profile.education}</Field>
        <Field label={t('english_level')}>{profile.english_level}</Field>
        <Field wide label={t('experience')}>
          {profile.experience}
        </Field>
      </Section>
      <Section title={t('publicProfile')}>
        <Field wide label={t('specialties')}>
          <div className="flex flex-wrap gap-2">
            {/* 与申请端共用方向编码，未翻译的方向保留原值。 */}
            {profile.specialties.map((code) => (
              <Tag key={code}>
                {formatMessage(
                  {
                    id: `applications.goal.${code === 'speaking' ? 'conversation' : code}`,
                    defaultMessage: '{code}',
                  },
                  { code },
                )}
              </Tag>
            ))}
          </div>
        </Field>
        {(['bio', 'teaching_style', 'target_students'] as const).map((key) => (
          <Field wide key={key} label={t(key)}>
            {profile[key]}
          </Field>
        ))}
      </Section>
      <Section title={t('materials')}>
        <Field wide label={t('video')}>
          {previews.video_url ? (
            <div className="flex flex-col items-start gap-2">
              {/* biome-ignore lint/a11y/useMediaCaption: 申请接口只提供原始视频，无字幕轨道。 */}
              <video
                controls
                preload="metadata"
                className="max-h-80 w-full rounded-lg bg-black"
                src={previews.video_url}
              />
              <a href={previews.video_url} target="_blank" rel="noreferrer">
                {t('openVideo')} <ExportOutlined />
              </a>
            </div>
          ) : (
            t('none')
          )}
        </Field>
        <Field wide label={t('certificates')}>
          <div className="flex flex-wrap items-end gap-4">
            {previews.certificate_urls.length
              ? previews.certificate_urls.map((url, i) => (
                  <Certificate
                    key={url}
                    url={url}
                    label={formatMessage(
                      { id: 'applications.file' },
                      { index: i + 1 },
                    )}
                  />
                ))
              : t('none')}
          </div>
        </Field>
        <Field wide label={t('agreement_version')}>
          {profile.agreement_version}
        </Field>
      </Section>
    </div>
  );
}
