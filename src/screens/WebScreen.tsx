import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { Body, Button } from '../components/ui';
import { useLang } from '../i18n';
import { SITE, sitePath } from '../lib/articles';
import { useTheme } from '../theme';

// Sitenin üst menüsü ve çerez penceresi uygulama içinde gizlenir; içerik sitedekiyle aynı kalır.
const injected = `
(function(){
  var s=document.createElement('style');
  s.textContent='.topbar,.site-header,header,footer,.cookie-dialog,.skip{display:none!important}';
  document.documentElement.appendChild(s);
})(); true;`;

export function SiteWebView({ path }: { path: string }) {
  const { p } = useTheme();
  const { t, lang } = useLang();
  const [failed, setFailed] = useState(false);
  const url = sitePath(lang, path);
  if (failed)
    return (
      <View style={{ flex: 1, padding: 16, gap: 12, backgroundColor: p.bg }}>
        <Body>{t('Sayfa yüklenemedi. İnternet bağlantınızı kontrol edin.', 'The page could not be loaded. Check your internet connection.')}</Body>
        <Button title={t('Tekrar dene', 'Try again')} onPress={() => setFailed(false)} />
        <Button title={t('Tarayıcıda aç', 'Open in browser')} variant="secondary" onPress={() => WebBrowser.openBrowserAsync(url)} />
      </View>
    );
  return (
    <WebView
      key={url}
      source={{ uri: url }}
      style={{ backgroundColor: p.bg }}
      injectedJavaScriptBeforeContentLoaded={injected}
      sharedCookiesEnabled
      startInLoadingState
      renderLoading={() => (
        <View style={{ position: 'absolute', inset: 0, justifyContent: 'center', backgroundColor: p.bg }}>
          <ActivityIndicator color={p.accent} />
        </View>
      )}
      onError={() => setFailed(true)}
      onShouldStartLoadWithRequest={(req) => {
        if (req.url.startsWith(SITE) || req.url === 'about:blank') return true;
        if (req.url.startsWith('http')) WebBrowser.openBrowserAsync(req.url);
        return false;
      }}
    />
  );
}

export function SurveyScreen() {
  return <SiteWebView path="/on-kayit/" />;
}
