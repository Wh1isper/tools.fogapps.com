import { useEffect, useRef, useState } from 'react';
import { createSampleJws, type JwsAlgorithm, type SecretEncoding } from '../../lib/jwt';
import { JWT_TASKS } from '../../tools/guides';
import type { ToolViewProps } from '../../tools/views';
import { PixelJwtIcon } from '../Icons';
import { InspectVerifyTab } from './InspectVerifyTab';
import { JweTab, type JweDecryptPrefill } from './JweTab';
import { KeyStudioTab } from './KeyStudioTab';
import { SignEncodeTab, type SignPrefill } from './SignEncodeTab';

type JwtTabId = (typeof JWT_TASKS)[number];

export function JwtTool({ messages }: ToolViewProps) {
  const jwt = messages.workbenches.jwt;
  const base64Errors = messages.workbenches.base64.errors;
  const common = messages.workbenches.common;
  const [activeTab, setActiveTab] = useState<JwtTabId>('inspect');
  const unlinkedTab = useRef<JwtTabId>('inspect');
  const fromTaskLink = useRef(false);

  // Shared Inspect & Verify state so handoffs are instant
  const [inspectToken, setInspectToken] = useState<string>('');
  const [inspectVerifyKey, setInspectVerifyKey] = useState<string>('');
  const [inspectSecretEncoding, setInspectSecretEncoding] = useState<SecretEncoding>('utf8');

  // Handoff triggers
  const [signPrefill, setSignPrefill] = useState<SignPrefill | null>(null);
  const [jweDecryptPrefill, setJweDecryptPrefill] = useState<JweDecryptPrefill | null>(null);

  useEffect(() => {
    function showLinkedTab() {
      const tab = JWT_TASKS.find((id) => window.location.hash === `#jwt-${id}`);
      if (tab) {
        fromTaskLink.current = true;
        setActiveTab(tab);
        document.getElementById(`jwt-${tab}`)?.scrollIntoView({ block: 'nearest' });
      } else if (fromTaskLink.current) {
        fromTaskLink.current = false;
        setActiveTab(unlinkedTab.current);
      }
    }
    showLinkedTab();
    window.addEventListener('hashchange', showLinkedTab);
    return () => window.removeEventListener('hashchange', showLinkedTab);
  }, []);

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

  function selectTab(tab: JwtTabId) {
    unlinkedTab.current = tab;
    if (fromTaskLink.current) {
      fromTaskLink.current = false;
      const { pathname, search } = window.location;
      window.history.replaceState(window.history.state, '', pathname + search);
    }
    setActiveTab(tab);
  }

  function handleOpenJweDecrypt(jweToken: string) {
    setJweDecryptPrefill({ id: Date.now(), token: jweToken });
    selectTab('jwe');
  }

  function handleSendToVerify(
    token: string,
    verifyKey: string,
    secretEncoding: SecretEncoding,
  ) {
    setInspectToken(token);
    setInspectVerifyKey(verifyKey);
    setInspectSecretEncoding(secretEncoding);
    selectTab('inspect');
  }

  function handleInspectNestedJws(jwsToken: string) {
    setInspectToken(jwsToken);
    setInspectVerifyKey('');
    selectTab('inspect');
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
    selectTab('sign');
  }

  function handleUseInVerify(verifyKey: string, secretEncoding: SecretEncoding) {
    setInspectVerifyKey(verifyKey);
    setInspectSecretEncoding(secretEncoding);
    selectTab('inspect');
  }

  const tabs: readonly { id: JwtTabId; label: string; activeBg: string }[] = [
    { id: 'inspect', label: jwt.tabs.inspect, activeBg: 'bg-mint' },
    { id: 'sign', label: jwt.tabs.sign, activeBg: 'bg-sky' },
    { id: 'jwe', label: jwt.tabs.jwe, activeBg: 'bg-lavender' },
    { id: 'keys', label: jwt.tabs.keys, activeBg: 'bg-tangerine' },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Header + 4-Tab Bar */}
      <section className="neo-panel min-w-0 bg-white p-4 sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-ink bg-sky shadow-[3px_3px_0_#111111]">
            <PixelJwtIcon className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-black tracking-[-0.025em] text-ink sm:text-2xl">
                {jwt.title}
              </h1>
              <span
                lang="en"
                dir="ltr"
                className="border-2 border-ink bg-sky-soft px-2 py-0.5 font-mono text-[11px] font-extrabold text-ink"
              >
                RFC 7515-7519 · 7638 · 8037
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted sm:text-sm">
              {jwt.subtitle}
            </p>
          </div>
        </div>

        {/* 4 Tabs */}
        <div
          role="tablist"
          aria-label={jwt.tablistLabel}
          className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`jwt-${tab.id}`}
                data-testid={`jwt-tab-${tab.id}`}
                aria-selected={active}
                onClick={() => selectTab(tab.id)}
                className={`neo-btn-sm flex min-w-0 cursor-pointer items-center justify-center px-2.5 py-2 text-center text-xs leading-snug font-extrabold break-words text-ink sm:px-3.5 sm:text-[13px] sm:whitespace-nowrap ${
                  active ? tab.activeBg : 'bg-white hover:bg-mist-panel'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Tab Content */}
      {activeTab === 'inspect' && (
        <InspectVerifyTab
          messages={jwt}
          base64Errors={base64Errors}
          common={common}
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
          messages={jwt}
          base64Errors={base64Errors}
          common={common}
          prefill={signPrefill}
          onSendToVerify={handleSendToVerify}
        />
      )}

      {activeTab === 'jwe' && (
        <JweTab
          messages={jwt}
          base64Errors={base64Errors}
          common={common}
          decryptPrefill={jweDecryptPrefill}
          onInspectNestedJws={handleInspectNestedJws}
        />
      )}

      {activeTab === 'keys' && (
        <KeyStudioTab
          messages={jwt}
          base64Errors={base64Errors}
          common={common}
          onUseInSign={handleUseInSign}
          onUseInVerify={handleUseInVerify}
        />
      )}
    </div>
  );
}
