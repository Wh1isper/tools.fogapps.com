import { useEffect, useState } from 'react';
import { t } from '../../i18n/copy';
import type { Locale } from '../../i18n/locale';
import { createSampleJws, type JwsAlgorithm, type SecretEncoding } from '../../lib/jwt';
import { PixelJwtIcon } from '../Icons';
import { StableText } from '../StableText';
import { InspectVerifyTab } from './InspectVerifyTab';
import { JweTab, type JweDecryptPrefill } from './JweTab';
import { KeyStudioTab } from './KeyStudioTab';
import { SignEncodeTab, type SignPrefill } from './SignEncodeTab';

interface JwtToolProps {
  locale: Locale;
}

type JwtTabId = 'inspect' | 'sign' | 'jwe' | 'keys';

export function JwtTool({ locale }: JwtToolProps) {
  const [activeTab, setActiveTab] = useState<JwtTabId>('inspect');

  // Shared Inspect & Verify state so handoffs are instant
  const [inspectToken, setInspectToken] = useState<string>('');
  const [inspectVerifyKey, setInspectVerifyKey] = useState<string>('');
  const [inspectSecretEncoding, setInspectSecretEncoding] = useState<SecretEncoding>('utf8');

  // Handoff triggers
  const [signPrefill, setSignPrefill] = useState<SignPrefill | null>(null);
  const [jweDecryptPrefill, setJweDecryptPrefill] = useState<JweDecryptPrefill | null>(null);

  // Load a live valid HS256 demo token on first mount so the workbench opens ready to inspect
  useEffect(() => {
    let cancelled = false;
    void createSampleJws('HS256').then((sample) => {
      if (cancelled) return;
      setInspectToken((prev) => (prev ? prev : sample.token));
      setInspectVerifyKey((prev) => (prev ? prev : sample.verificationKey));
      setInspectSecretEncoding(sample.secretEncoding);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function handleOpenJweDecrypt(jweToken: string) {
    setJweDecryptPrefill({ id: Date.now(), token: jweToken });
    setActiveTab('jwe');
  }

  function handleSendToVerify(
    token: string,
    verifyKey: string,
    secretEncoding: SecretEncoding,
  ) {
    setInspectToken(token);
    setInspectVerifyKey(verifyKey);
    setInspectSecretEncoding(secretEncoding);
    setActiveTab('inspect');
  }

  function handleInspectNestedJws(jwsToken: string) {
    setInspectToken(jwsToken);
    setInspectVerifyKey('');
    setActiveTab('inspect');
  }

  function handleUseInSign(params: {
    alg: JwsAlgorithm;
    signingKey: string;
    verificationKey: string;
    secretEncoding: SecretEncoding;
    publicPem?: string;
    publicJwkJson?: string;
    kid?: string;
  }) {
    setSignPrefill({ id: Date.now(), ...params });
    setActiveTab('sign');
  }

  function handleUseInVerify(verifyKey: string, secretEncoding: SecretEncoding) {
    setInspectVerifyKey(verifyKey);
    setInspectSecretEncoding(secretEncoding);
    setActiveTab('inspect');
  }

  const tabs: readonly { id: JwtTabId; en: string; zh: string; activeBg: string }[] = [
    { id: 'inspect', en: 'Inspect & Verify', zh: '解析与验签', activeBg: 'bg-mint' },
    { id: 'sign', en: 'Sign / Encode', zh: '签发 JWS', activeBg: 'bg-sky' },
    { id: 'jwe', en: 'JWE Encrypt / Decrypt', zh: 'JWE 加解密', activeBg: 'bg-lavender' },
    { id: 'keys', en: 'Key & JWK Studio', zh: '密钥与 JWK 工坊', activeBg: 'bg-tangerine' },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Header + 4-Tab Bar */}
      <section className="neo-panel bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-ink bg-sky shadow-[3px_3px_0_#111111]">
            <PixelJwtIcon className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-black tracking-[-0.025em] text-ink sm:text-2xl">
                <StableText
                  locale={locale}
                  en="JWT & JOSE Workbench"
                  zh="JWT 与 JOSE 工作台"
                />
              </h1>
              <span
                lang="en"
                className="border-2 border-ink bg-sky-soft px-2 py-0.5 font-mono text-[11px] font-extrabold text-ink"
              >
                RFC 7515-7519 · 7638 · 8037
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted sm:text-sm">
              <StableText
                locale={locale}
                en="Inspect, verify, sign JWS, encrypt & decrypt JWE, and manage PEM/JWK keys in browser Web Crypto."
                zh="基于浏览器 Web Crypto 实现 JWS 解析验签、签发、JWE 加解密以及 PEM / JWK 密钥工坊。"
              />
            </p>
          </div>
        </div>

        {/* 4 Tabs */}
        <div
          role="tablist"
          aria-label={t(locale, 'JWT & JOSE workbench sections', 'JWT 与 JOSE 功能分区')}
          className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                data-testid={`jwt-tab-${tab.id}`}
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`neo-btn-sm flex cursor-pointer items-center justify-center px-3 py-2 text-center text-xs font-extrabold text-ink sm:px-3.5 sm:text-[13px] ${
                  active ? tab.activeBg : 'bg-white hover:bg-mist-panel'
                }`}
              >
                <StableText
                  locale={locale}
                  className="inline-grid place-items-center sm:whitespace-nowrap"
                  en={tab.en}
                  zh={tab.zh}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Tab Content */}
      {activeTab === 'inspect' && (
        <InspectVerifyTab
          locale={locale}
          token={inspectToken}
          onTokenChange={setInspectToken}
          verifyKey={inspectVerifyKey}
          onVerifyKeyChange={setInspectVerifyKey}
          secretEncoding={inspectSecretEncoding}
          onSecretEncodingChange={setInspectSecretEncoding}
          onOpenJweDecrypt={handleOpenJweDecrypt}
        />
      )}

      {activeTab === 'sign' && (
        <SignEncodeTab
          locale={locale}
          prefill={signPrefill}
          onSendToVerify={handleSendToVerify}
        />
      )}

      {activeTab === 'jwe' && (
        <JweTab
          locale={locale}
          decryptPrefill={jweDecryptPrefill}
          onInspectNestedJws={handleInspectNestedJws}
        />
      )}

      {activeTab === 'keys' && (
        <KeyStudioTab
          locale={locale}
          onUseInSign={handleUseInSign}
          onUseInVerify={handleUseInVerify}
        />
      )}
    </div>
  );
}
