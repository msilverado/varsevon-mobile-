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
import { ThemeProvider, useTheme } from './src/theme';

const Tab = createBottomTabNavigator<TabParams>();
const HomeStack = createNativeStackNavigator<HomeStackParams>();
const ArticlesStack = createNativeStackNavigator<ArticlesStackParams>();
const FirstCarStack = createNativeStackNavigator<{ FirstCarMain: undefined }>();
const GameStack = createNativeStackNavigator<{ GameMain: undefined }>();
const MoreStack = createNativeStackNavigator<MoreStackParams>();

function useStackOptions() {
  const { p } = useTheme();
  return {
    headerStyle: { backgroundColor: p.header },
    headerTintColor: p.headerText,
    headerTitleStyle: { fontWeight: '700' as const },
    contentStyle: { backgroundColor: p.bg },
    headerBackTitle: 'Geri',
  };
}

const HomeNav = () => (
  <HomeStack.Navigator screenOptions={useStackOptions()}>
    <HomeStack.Screen name="HomeMain" component={HomeScreen} options={{ title: 'Varsevon' }} />
  </HomeStack.Navigator>
);
const ArticlesNav = () => (
  <ArticlesStack.Navigator screenOptions={useStackOptions()}>
    <ArticlesStack.Screen name="ArticleList" component={ArticlesScreen} options={{ title: 'Yazılar & rehberler' }} />
    <ArticlesStack.Screen name="Article" component={ArticleScreen} options={{ title: '' }} />
  </ArticlesStack.Navigator>
);
const FirstCarNav = () => (
  <FirstCarStack.Navigator screenOptions={useStackOptions()}>
    <FirstCarStack.Screen name="FirstCarMain" component={FirstCarScreen} options={{ title: 'İlk aracım' }} />
  </FirstCarStack.Navigator>
);
const GameNav = () => (
  <GameStack.Navigator screenOptions={useStackOptions()}>
    <GameStack.Screen name="GameMain" component={GameScreen} options={{ title: 'Aracını tanı · Oyun' }} />
  </GameStack.Navigator>
);
const MoreNav = () => (
  <MoreStack.Navigator screenOptions={useStackOptions()}>
    <MoreStack.Screen name="MoreMain" component={MoreScreen} options={{ title: 'Daha fazla' }} />
    <MoreStack.Screen name="Lab" component={LabScreen} options={{ title: 'Öğrenme laboratuvarı' }} />
    <MoreStack.Screen name="Survey" component={SurveyScreen} options={{ title: 'Talep anketi' }} />
  </MoreStack.Navigator>
);

const icons: Record<keyof TabParams, [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap]> = {
  HomeTab: ['home', 'home-outline'],
  ArticlesTab: ['newspaper', 'newspaper-outline'],
  FirstCarTab: ['car-sport', 'car-sport-outline'],
  GameTab: ['game-controller', 'game-controller-outline'],
  MoreTab: ['grid', 'grid-outline'],
};

function Root() {
  const { p } = useTheme();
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
        <Tab.Screen name="HomeTab" component={HomeNav} options={{ title: 'Ana sayfa' }} />
        <Tab.Screen name="ArticlesTab" component={ArticlesNav} options={{ title: 'Yazılar' }} />
        <Tab.Screen name="FirstCarTab" component={FirstCarNav} options={{ title: 'İlk aracım' }} />
        <Tab.Screen name="GameTab" component={GameNav} options={{ title: 'Oyun' }} />
        <Tab.Screen name="MoreTab" component={MoreNav} options={{ title: 'Daha fazla' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Root />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
