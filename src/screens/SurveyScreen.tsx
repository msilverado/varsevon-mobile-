import Ionicons from '@expo/vector-icons/Ionicons';
import * as WebBrowser from 'expo-web-browser';
import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, FlatList, KeyboardAvoidingView, Linking, Modal, Platform, Pressable, ScrollView, type ScrollViewInstance, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Body, Button, Card, Eyebrow, H1, H2, Screen } from '../components/ui';
import { useLang } from '../i18n';
import { sitePath } from '../lib/articles';
import {
  countryOptions, customerProfiles, decisionCriteria, districtOptions, emptyForm, FieldKey, interests, newSubmissionId, Option,
  Pair, powertrains, primaryNeeds, provinceOptions, submitSurvey, SurveyError, SurveyForm, timeframes, validate, willingness,
} from '../lib/survey';
import { useTheme } from '../theme';

const CONTACT = 'iletisim@varsevon.com';

/** Bu formda toplanan veriler: App Store / Google Play gizlilik beyanıyla aynı liste. */
const collected: { icon: keyof typeof Ionicons.glyphMap; what: Pair; why: Pair }[] = [
  {
    icon: 'person-outline',
    what: ['Ad soyad ve e-posta', 'Full name and email'],
    why: ['Yanıtınızla ilgili size dönebilmek ve isterseniz bekleme listesi için.', 'To follow up on your response and, if you choose, for the waiting list.'],
  },
  {
    icon: 'location-outline',
    what: ['Ülke, il ve ilçe (kendiniz seçersiniz)', 'Country, province and district (you choose them)'],
    why: ['İhtiyacın hangi bölgelerde yoğunlaştığını görmek için. Cihaz konumu kullanılmaz.', 'To see which regions need help most. Device location is never used.'],
  },
  {
    icon: 'car-outline',
    what: ['Araç, profil, ihtiyaç ve ödeme isteği', 'Vehicle, profile, need and willingness to pay'],
    why: ['Hangi çözüme öncelik vereceğimizi belirlemek için.', 'To decide which solution to build first.'],
  },
];

export default function SurveyScreen() {
  const { p } = useTheme();
  const { t, li, lang } = useLang();
  const [form, setForm] = useState<SurveyForm>(emptyForm);
  const [errors, setErrors] = useState<FieldKey[]>([]);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<{ text: string; offerWeb: boolean } | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const id = useRef(newSubmissionId()).current;
  const scroll = useRef<ScrollViewInstance>(null);

  const countries = useMemo(() => countryOptions(lang), [lang]);
  const districts = useMemo(() => districtOptions(form.city), [form.city]);
  const surveyUrl = sitePath(lang, '/on-kayit/');
  const privacyUrl = sitePath(lang, '/gizlilik/');

  const set = <K extends FieldKey>(key: K, value: SurveyForm[K]) => {
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (key === 'country' && value !== 'TR') { next.city = ''; next.district = ''; }
      if (key === 'country' && value === 'TR' && f.country !== 'TR') { next.city = ''; next.district = ''; }
      if (key === 'city') next.district = '';
      return next;
    });
    if (errors.includes(key)) setErrors((e) => e.filter((k) => k !== key));
  };
  const bad = (k: FieldKey) => errors.includes(k);

  async function send() {
    setFailure(null);
    const invalid = validate(form);
    setErrors(invalid);
    if (invalid.length) {
      setFailure({ text: t('Lütfen işaretli alanları kontrol edin.', 'Please check the highlighted fields.'), offerWeb: false });
      return;
    }
    setSending(true);
    try {
      const message = await submitSurvey(form, id);
      setDone(message);
      scroll.current?.scrollTo({ y: 0, animated: true });
    } catch (e) {
      const err = e instanceof SurveyError ? e : new SurveyError('', 'network');
      if (err.kind === 'network')
        setFailure({ text: t('Bağlantı kurulamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.', 'Could not connect. Check your internet connection and try again.'), offerWeb: true });
      else if (err.kind === 'rejected')
        setFailure({ text: t('Yanıtınız uygulamadan iletilemedi. Formu web sayfasından gönderebilirsiniz.', 'Your response could not be sent from the app. You can submit the form on the website instead.'), offerWeb: true });
      else
        setFailure({ text: lang === 'tr' && err.message ? err.message : t('Kaydınız alınamadı. Alanları kontrol edip tekrar deneyin.', 'Your response was not accepted. Check the fields and try again.'), offerWeb: true });
    } finally {
      setSending(false);
    }
  }

  if (done !== null)
    return (
      <Screen>
        <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 28 }}>
          <Ionicons name="checkmark-circle" size={56} color={p.success} />
          <H2 style={{ textAlign: 'center' }}>{t('Teşekkürler, yanıtınız alındı.', 'Thank you, your response has been received.')}</H2>
          {done && lang === 'tr' ? <Body muted style={{ textAlign: 'center' }}>{done}</Body> : null}
          <Body muted style={{ textAlign: 'center' }}>
            {t(`Silme, düzeltme veya bekleme listesinden çıkma için ${CONTACT} adresine yazabilirsiniz.`,
              `To delete or correct your data, or leave the waiting list, email ${CONTACT}.`)}
          </Body>
        </Card>
      </Screen>
    );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: p.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 14 }} keyboardShouldPersistTaps="handled">
        <View style={{ gap: 6 }}>
          <Eyebrow>{t('VARSEVON · TALEP DOĞRULAMA', 'VARSEVON · DEMAND VALIDATION')}</Eyebrow>
          <H1>{t('Önce ihtiyacınızı anlayalım.', 'Let’s understand what you need first.')}</H1>
          <Body muted>
            {t('Yaklaşık 3–4 dakika. Yanıtlarınız hangi çözümlere öncelik vereceğimizi belirlememize yardımcı olur. Bu bir servis randevusu değildir; ödeme alınmaz.',
              'About 3–4 minutes. Your answers help us decide which solutions to build first. This is not a service appointment; no payment is collected.')}
          </Body>
        </View>

        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="shield-checkmark-outline" size={22} color={p.accent} />
            <H2 style={{ flex: 1 }}>{t('Bu formda toplanan veriler', 'Data collected by this form')}</H2>
          </View>
          {collected.map((c) => (
            <View key={c.icon} style={{ flexDirection: 'row', gap: 12, paddingVertical: 4 }}>
              <Ionicons name={c.icon} size={20} color={p.muted} style={{ marginTop: 2 }} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ color: p.text, fontWeight: '700', fontSize: 15 }}>{c.what[li]}</Text>
                <Text style={{ color: p.muted, fontSize: 14, lineHeight: 20 }}>{c.why[li]}</Text>
              </View>
            </View>
          ))}
          <View style={{ height: 1, backgroundColor: p.border, marginVertical: 4 }} />
          <Text style={{ color: p.muted, fontSize: 14, lineHeight: 20 }}>
            {t(`Plaka, şasi numarası, ödeme bilgisi ve cihaz konumu istenmez. Yanıtları yalnızca veri sorumlusu Mehmet Ün (Varsevon) görür; satılmaz, reklam veya takip için kullanılmaz. Sitenin barındırma altyapısında (Cloudflare) gönderimden itibaren 365 gün saklanır. Silme ve düzeltme talepleri: ${CONTACT}.`,
              `We never ask for registration plates, VINs, payment details or device location. Responses are seen only by the data controller, Mehmet Ün (Varsevon); they are never sold or used for advertising or tracking. They are stored on the site’s hosting infrastructure (Cloudflare) for 365 days from submission. Deletion and correction requests: ${CONTACT}.`)}
          </Text>
          <Pressable onPress={() => WebBrowser.openBrowserAsync(privacyUrl)} accessibilityRole="link">
            <Text style={{ color: p.accent, fontWeight: '700', fontSize: 15 }}>{t('Anket aydınlatma metnini oku ›', 'Read the survey privacy notice ›')}</Text>
          </Pressable>
        </Card>

        <Card>
          <H2>{t('İletişim', 'Contact')}</H2>
          <Field label={t('Ad soyad *', 'Full name *')} error={bad('name') ? t('En az 2 karakter girin.', 'Enter at least 2 characters.') : undefined}>
            <Input value={form.name} onChangeText={(v) => set('name', v)} invalid={bad('name')} maxLength={100}
              autoComplete="name" textContentType="name" label={t('Ad soyad', 'Full name')} />
          </Field>
          <Field label={t('E-posta *', 'Email *')} error={bad('email') ? t('Geçerli bir e-posta adresi girin.', 'Enter a valid email address.') : undefined}>
            <Input value={form.email} onChangeText={(v) => set('email', v)} invalid={bad('email')} maxLength={254}
              autoComplete="email" textContentType="emailAddress" keyboardType="email-address" autoCapitalize="none" label={t('E-posta', 'Email')} />
          </Field>
        </Card>

        <Card>
          <H2>{t('Profiliniz ve aracınız', 'Your profile and vehicle')}</H2>
          <Body muted style={{ fontSize: 14 }}>{t('Profil soruları isteğe bağlıdır; seçimi kaldırmak için tekrar dokunun.', 'Profile questions are optional; tap again to clear a choice.')}</Body>
          <Field label={t('Hangi profille katılıyorsunuz?', 'Which profile best describes you?')}>
            <Choices options={customerProfiles} value={form.customerProfile} onChange={(v) => set('customerProfile', v)} optional />
          </Field>
          <Field label={t('Hangi araç türüyle ilgileniyorsunuz?', 'Which type of vehicle are you interested in?')}>
            <Choices options={powertrains} value={form.powertrain} onChange={(v) => set('powertrain', v)} optional />
          </Field>
          <Field label={t('Araç marka / model *', 'Vehicle make / model *')}
            hint={t('Örn. Renault Megane E-Tech. Aracınız yoksa “Henüz aracım yok” yazabilirsiniz.', 'For example, Renault Megane E-Tech. You can enter “I don’t own a car yet”.')}
            error={bad('vehicle') ? t('Bu alan zorunlu.', 'This field is required.') : undefined}>
            <Input value={form.vehicle} onChangeText={(v) => set('vehicle', v)} invalid={bad('vehicle')} maxLength={120} label={t('Araç marka / model', 'Vehicle make / model')} />
          </Field>
        </Card>

        <Card>
          <H2>{t('İhtiyacınız ve beklentiniz', 'Your needs and expectations')}</H2>
          <Field label={t('En çok hangi konuda desteğe ihtiyacınız var?', 'What do you most need help with?')}>
            <Choices options={primaryNeeds} value={form.primaryNeed} onChange={(v) => set('primaryNeed', v)} optional />
          </Field>
          <Field label={t('Bu ihtiyacı ne zaman çözmek istiyorsunuz?', 'When would you like to address this need?')}>
            <Choices options={timeframes} value={form.timeframe} onChange={(v) => set('timeframe', v)} optional />
          </Field>
          <Field label={t('Seçiminizde en önemli ölçüt nedir?', 'What matters most when choosing a solution?')}>
            <Choices options={decisionCriteria} value={form.decisionCriterion} onChange={(v) => set('decisionCriterion', v)} optional />
          </Field>
          <Field label={t('Öncelikli çözüm türünüz *', 'Your preferred solution type *')}
            hint={t('Şu anda sizin için en değerli olan tek seçeneği seçin.', 'Select the one option that would be most valuable to you right now.')}
            error={bad('interest') ? t('Bir seçenek seçin.', 'Select an option.') : undefined}>
            <Choices options={interests} value={form.interest} onChange={(v) => set('interest', v)} />
          </Field>
          <Field label={t('Ücretli bir çözüm için istek düzeyiniz *', 'Willingness to pay for a solution *')}
            hint={t('Fiyat teklifi veya satın alma taahhüdü değildir.', 'This is not a quote or a commitment to buy.')}
            error={bad('willingness') ? t('Bir seçenek seçin.', 'Select an option.') : undefined}>
            <Choices options={willingness} value={form.willingness} onChange={(v) => set('willingness', v)} vertical />
          </Field>
        </Card>

        <Card>
          <H2>{t('Yaşadığınız yer', 'Where you live')}</H2>
          <Field label={t('Yaşadığınız ülke *', 'Country of residence *')} error={bad('country') ? t('Ülke seçin.', 'Select a country.') : undefined}>
            <Select title={t('Ülke seçin', 'Select a country')} options={countries} value={form.country} onChange={(v) => set('country', v)} invalid={bad('country')} />
          </Field>
          {form.country === 'TR' ? (
            <>
              <Field label={t('Yaşadığınız il *', 'Province *')} error={bad('city') ? t('İl seçin.', 'Select a province.') : undefined}>
                <Select title={t('İl seçin', 'Select a province')} options={provinceOptions} value={form.city} onChange={(v) => set('city', v)} invalid={bad('city')} />
              </Field>
              {form.city ? (
                <Field label={t('Yaşadığınız ilçe *', 'District *')} error={bad('district') ? t('İlçe seçin.', 'Select a district.') : undefined}>
                  <Select title={t('İlçe seçin', 'Select a district')} options={districts} value={form.district} onChange={(v) => set('district', v)} invalid={bad('district')} />
                </Field>
              ) : null}
            </>
          ) : null}
        </Card>

        <Card>
          <Check checked={form.acknowledged} onPress={() => set('acknowledged', !form.acknowledged)} invalid={bad('acknowledged')}
            text={t('Anket aydınlatma metnini okudum. Bilgilerimi bu araştırmada ihtiyacımın değerlendirilmesi amacıyla iletiyorum. *',
              'I have read the survey privacy notice and submit my information so my needs can be assessed in this research. *')} />
          <Check checked={form.waitlist} onPress={() => set('waitlist', !form.waitlist)}
            text={t('İsteğe bağlı: Seçtiğim ihtiyaç için bir çözüm veya pilot çalışma hazır olduğunda e-posta ile bilgilendirilmek üzere bekleme listesine katılmak istiyorum. Bu tercihi iletişim adresinden geri alabilirim.',
              'Optional: I would like to join the waiting list and receive an email when a solution or pilot addressing my selected need is ready. I can withdraw this preference via the contact email.')} />
          <Text style={{ color: p.muted, fontSize: 13, lineHeight: 19 }}>
            {t('Bekleme listesine katılmadan da gönderebilirsiniz. Genel pazarlama bültenine kayıt yapılmaz; otomatik e-posta gönderilmez.',
              'You can submit without joining the waiting list. This does not subscribe you to a marketing newsletter; no automatic emails are sent.')}
          </Text>
        </Card>

        {failure ? (
          <Card style={{ borderColor: p.danger }}>
            <Text style={{ color: p.danger, fontWeight: '700', fontSize: 15, lineHeight: 21 }} accessibilityLiveRegion="polite">{failure.text}</Text>
            {failure.offerWeb ? (
              <Button title={t('Web formunu aç', 'Open the web form')} variant="secondary" onPress={() => WebBrowser.openBrowserAsync(surveyUrl)} />
            ) : null}
          </Card>
        ) : null}

        {sending ? (
          <View style={{ minHeight: 48, justifyContent: 'center' }}><ActivityIndicator color={p.accent} /></View>
        ) : (
          <Button title={t('Yanıtımı gönder', 'Submit my response')} onPress={send} />
        )}
        <Pressable onPress={() => Linking.openURL(`mailto:${CONTACT}`)} accessibilityRole="link">
          <Text style={{ color: p.muted, fontSize: 13, textAlign: 'center' }}>{t('Sorularınız için', 'Questions?')} {CONTACT}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  const { p } = useTheme();
  return (
    <View style={{ gap: 6, marginTop: 4 }}>
      <Text style={{ color: p.text, fontSize: 15, fontWeight: '700' }}>{label}</Text>
      {hint ? <Text style={{ color: p.muted, fontSize: 13, lineHeight: 18 }}>{hint}</Text> : null}
      {children}
      {error ? <Text style={{ color: p.danger, fontSize: 13, fontWeight: '600' }}>{error}</Text> : null}
    </View>
  );
}

function Input({ label, invalid, ...props }: React.ComponentProps<typeof TextInput> & { label: string; invalid?: boolean }) {
  const { p } = useTheme();
  return (
    <TextInput
      {...props}
      accessibilityLabel={label}
      placeholderTextColor={p.muted}
      style={{ borderWidth: 1.5, borderColor: invalid ? p.danger : p.border, borderRadius: 10, padding: 12, fontSize: 16, color: p.text, backgroundColor: p.bg }}
    />
  );
}

function Choices({ options, value, onChange, optional, vertical }: {
  options: Option[]; value: string; onChange: (v: string) => void; optional?: boolean; vertical?: boolean;
}) {
  const { p } = useTheme();
  const { li } = useLang();
  return (
    <View style={vertical ? { gap: 8 } : { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(on && optional ? '' : o.value)}
            accessibilityRole="radio" accessibilityState={{ selected: on }}
            style={({ pressed }) => [{
              borderWidth: 1.5, borderColor: on ? p.accent : p.border, backgroundColor: on ? p.accent : p.card,
              borderRadius: vertical ? 10 : 999, paddingVertical: vertical ? 12 : 8, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center',
            }, pressed && { opacity: 0.8 }]}>
            <Text style={{ color: on ? p.accentText : p.text, fontWeight: '600', fontSize: 14 }}>{o.label[li]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Check({ checked, onPress, text, invalid }: { checked: boolean; onPress: () => void; text: string; invalid?: boolean }) {
  const { p } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked }}
      style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 6 }}>
      <View style={{
        width: 26, height: 26, borderRadius: 7, borderWidth: 2, marginTop: 1,
        borderColor: checked ? p.accent : invalid ? p.danger : p.border, backgroundColor: checked ? p.accent : 'transparent',
        alignItems: 'center', justifyContent: 'center',
      }}>
        {checked ? <Text style={{ color: p.accentText, fontWeight: '900' }}>✓</Text> : null}
      </View>
      <Text style={{ color: invalid ? p.danger : p.text, flex: 1, fontSize: 15, lineHeight: 21 }}>{text}</Text>
    </Pressable>
  );
}

/** Aramada büyük/küçük harf ve aksan farkını yok sayar: "izmir" → "İzmir", "cesme" → "Çeşme". */
function fold(s: string): string {
  return s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** Uzun listeler (ülke, il, ilçe) için aramalı seçim penceresi. */
function Select({ title, options, value, onChange, invalid }: {
  title: string; options: Option[]; value: string; onChange: (v: string) => void; invalid?: boolean;
}) {
  const { p } = useTheme();
  const { t, li } = useLang();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const current = options.find((o) => o.value === value);
  const q = fold(query.trim());
  const shown = q ? options.filter((o) => fold(o.label[li]).includes(q)) : options;
  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={title}
        style={{ borderWidth: 1.5, borderColor: invalid ? p.danger : p.border, borderRadius: 10, padding: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: p.bg }}>
        <Text style={{ flex: 1, fontSize: 16, color: current ? p.text : p.muted }}>{current ? current.label[li] : t('Seçiniz', 'Select')}</Text>
        <Ionicons name="chevron-down" size={18} color={p.muted} />
      </Pressable>
      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }} edges={['top', 'bottom']}>
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 }}>
            <Text style={{ flex: 1, color: p.text, fontSize: 18, fontWeight: '800' }}>{title}</Text>
            <Pressable onPress={() => setOpen(false)} accessibilityRole="button" hitSlop={10}>
              <Text style={{ color: p.accent, fontSize: 16, fontWeight: '700' }}>{t('Kapat', 'Close')}</Text>
            </Pressable>
          </View>
          <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
            <TextInput value={query} onChangeText={setQuery} placeholder={t('Ara', 'Search')} placeholderTextColor={p.muted}
              autoCorrect={false} accessibilityLabel={t('Ara', 'Search')}
              style={{ borderWidth: 1.5, borderColor: p.border, borderRadius: 10, padding: 12, fontSize: 16, color: p.text, backgroundColor: p.card }} />
          </View>
          <FlatList
            data={shown}
            keyExtractor={(o) => o.value}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={30}
            renderItem={({ item }) => {
              const on = item.value === value;
              return (
                <Pressable onPress={() => { onChange(item.value); setOpen(false); setQuery(''); }} accessibilityRole="button" accessibilityState={{ selected: on }}
                  style={({ pressed }) => ({ paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: p.border, opacity: pressed ? 0.7 : 1 })}>
                  <Text style={{ flex: 1, color: p.text, fontSize: 16, fontWeight: on ? '800' : '400' }}>{item.label[li]}</Text>
                  {on ? <Ionicons name="checkmark" size={20} color={p.accent} /> : null}
                </Pressable>
              );
            }}
            ListEmptyComponent={<Text style={{ color: p.muted, padding: 16 }}>{t('Sonuç yok.', 'No results.')}</Text>}
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}
