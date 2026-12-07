import Ionicons from '@expo/vector-icons/Ionicons';
import { DarkTheme, DefaultTheme, NavigationContainer, Theme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { ArticlesStackParams, HomeStackParams, MoreStackParams, TabParams } from './src/navigation';
import ArticleScreen from './src/screens/ArticleScreen';
import ArticlesScreen from './src/screens/ArticlesScreen';
import FirstCarScreen from './src/screens/FirstCarScreen';
import GameScreen from './src/screens/GameScreen';
import HomeScreen from './src/screens/HomeScreen';
import LabScreen from './src/screens/LabScreen';
import MoreScreen from './src/screens/MoreScreen';
import { SurveyScreen } from './src/screens/WebScreen';
import { LanguageProvider, useLang } from './src/i18n';
import { ThemeProvider, useTheme } from './src/theme';

const Tab = createBottomTabNavigator<TabParams>();
const HomeStack = createNativeStackNavigator<HomeStackParams>();
const ArticlesStack = createNativeStackNavigator<ArticlesStackParams>();
const FirstCarStack = createNativeStackNavigator<{ FirstCarMain: undefined }>();
const GameStack = createNativeStackNavigator<{ GameMain: undefined }>();
const MoreStack = createNativeStackNavigator<MoreStackParams>();

function useStackOptions() {
  const { p } = useTheme();
  const { t } = useLang();
  return {
    headerStyle: { backgroundColor: p.header },
    headerTintColor: p.headerText,
    headerTitleStyle: { fontWeight: '700' as const },
    contentStyle: { backgroundColor: p.bg },
    headerBackTitle: t('Geri', 'Back'),
  };
}

// Başlıklar seçili dile göre değişir.
const HomeNav = () => (
  <HomeStack.Navigator screenOptions={useStackOptions()}>
    <HomeStack.Screen name="HomeMain" component={HomeScreen} options={{ title: 'Varsevon' }} />
  </HomeStack.Navigator>
);
const ArticlesNav = () => {
  const { t } = useLang();
  return (
  <ArticlesStack.Navigator screenOptions={useStackOptions()}>
    <ArticlesStack.Screen name="ArticleList" component={ArticlesScreen} options={{ title: t('Yazılar & rehberler', 'Articles & guides') }} />
    <ArticlesStack.Screen name="Article" component={ArticleScreen} options={{ title: '' }} />
  </ArticlesStack.Navigator>
  );
};
const FirstCarNav = () => {
  const { t } = useLang();
  return (
  <FirstCarStack.Navigator screenOptions={useStackOptions()}>
    <FirstCarStack.Screen name="FirstCarMain" component={FirstCarScreen} options={{ title: t('İlk aracım', 'My first EV') }} />
  </FirstCarStack.Navigator>
  );
};
const GameNav = () => {
  const { t } = useLang();
  return (
  <GameStack.Navigator screenOptions={useStackOptions()}>
    <GameStack.Screen name="GameMain" component={GameScreen} options={{ title: t('Aracını tanı · Oyun', 'Know your EV · Game') }} />
  </GameStack.Navigator>
  );
};
const MoreNav = () => {
  const { t } = useLang();
  return (
  <MoreStack.Navigator screenOptions={useStackOptions()}>
    <MoreStack.Screen name="MoreMain" component={MoreScreen} options={{ title: t('Daha fazla', 'More') }} />
    <MoreStack.Screen name="Lab" component={LabScreen} options={{ title: t('Öğrenme laboratuvarı', 'Learning laboratory') }} />
    <MoreStack.Screen name="Survey" component={SurveyScreen} options={{ title: t('Talep anketi', 'Demand survey') }} />
  </MoreStack.Navigator>
  );
};

const icons: Record<keyof TabParams, [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap]> = {
  HomeTab: ['home', 'home-outline'],
  ArticlesTab: ['newspaper', 'newspaper-outline'],
  FirstCarTab: ['car-sport', 'car-sport-outline'],
  GameTab: ['game-controller', 'game-controller-outline'],
  MoreTab: ['grid', 'grid-outline'],
};

function Root() {
  const { p } = useTheme();
  const { t } = useLang();
  const navTheme: Theme = useMemo(() => {
    const base = p.name === 'light' ? DefaultTheme : DarkTheme;
    return { ...base, colors: { ...base.colors, background: p.bg, card: p.header, text: p.headerText, border: p.border, primary: p.accent } };
  }, [p]);
  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={p.statusBar} />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: p.name === 'light' ? '#3D7A12' : p.accent,
          tabBarInactiveTintColor: p.muted,
          tabBarStyle: { backgroundColor: p.header, borderTopColor: p.border },
          tabBarIcon: ({ focused, color, size }) => <Ionicons name={icons[route.name][focused ? 0 : 1]} color={color} size={size} />,
        })}
      >
        <Tab.Screen name="HomeTab" component={HomeNav} options={{ title: t('Ana sayfa', 'Home') }} />
        <Tab.Screen name="ArticlesTab" component={ArticlesNav} options={{ title: t('Yazılar', 'Articles') }} />
        <Tab.Screen name="FirstCarTab" component={FirstCarNav} options={{ title: t('İlk aracım', 'My first EV') }} />
        <Tab.Screen name="GameTab" component={GameNav} options={{ title: t('Oyun', 'Game') }} />
        <Tab.Screen name="MoreTab" component={MoreNav} options={{ title: t('Daha fazla', 'More') }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <ThemeProvider>
          <Root />
        </ThemeProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
