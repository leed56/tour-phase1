import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator, Image, ImageBackground, KeyboardAvoidingView, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions, type ImageSourcePropType,
} from 'react-native';
import { MobileLanguage, MobileTranslationKey, getAppSupportedLanguages } from './mobileI18n';
import { getMobileLoginContent, getMobileOnboardingSlides, getMobileSafetyContent } from './mobileOnboardingContent';
import { continueAsPreview, hasMobileFirebaseConfig, mobileSendPasswordReset, mobileSignIn, mobileSignUp } from './mobileFirebaseAuth';
import { useSocialAuth } from './useSocialAuth';
import { AppleSignInButton } from './components/AppleSignInButton';
import { getExtraCopy } from './extraI18n';
import { royalFonts as f } from './theme/royalFonts';
import { royalTheme } from './theme/royalTheme';

const c = royalTheme.colors;
const rock = require('../assets/home/hero-sigiriya.png');
const coast = require('../assets/home/mirissa.png');
const hills = require('../assets/home/ella.png');
const fort = require('../assets/home/galle.png');
const seal = require('../assets/brand/royal-mark.png');
const scenes = [coast, rock, fort, hills];
const places = ['Mirissa', 'Sigiriya', 'Galle Fort', 'Ella'];

function Brand({ large = false }: { large?: boolean }) {
  return <View style={[s.line, large && {flexDirection: 'column'}]} accessible accessibilityLabel="Ceylon Royal Travels">
    <Image source={seal} fadeDuration={0} resizeMode="contain" style={{width:large ? 92 : 40,height:large ? 92 : 40}}/>
    <View style={large && s.center}>
      <Text style={[s.wordmark,large && {fontSize:44}]}>Ceylon Royal</Text>
      <Text style={[s.brandSub,large && {fontSize:12,letterSpacing:4}]}>TRAVELS · SRI LANKA</Text>
    </View>
  </View>;
}

export function SplashScreen() {
  return <ImageBackground source={rock} imageStyle={{width:"100%",height:"100%"}} style={[s.full,s.center]}>
    <LinearGradient colors={['#03191577','#031915bb','#031915']} style={StyleSheet.absoluteFill}/>
    <Brand large/>
  </ImageBackground>;
}

function ScenicHeader({image,children}: {image:ImageSourcePropType;children:ReactNode}) {
  const {height} = useWindowDimensions();
  return <ImageBackground source={image} imageStyle={{height:"100%",width:"100%"}} style={[s.header,{minHeight: Math.min(310, Math.max(155,height * .275))}]}>
    <LinearGradient colors={['#00161359','#00161330',c.background]} locations={[0,.36,1]} style={StyleSheet.absoluteFill}/>
    <Brand/>
    <View style={s.headingBlock}>{children}</View>
  </ImageBackground>;
}

export function LanguageSelectScreen({selected,onChoose,t}: {selected:MobileLanguage;onChoose:(language:MobileLanguage)=>void;t:(key:MobileTranslationKey)=>string}) {
  const { width } = useWindowDimensions();
  return <ScrollView style={s.full} contentContainerStyle={{paddingBottom:24}}>
    <ScenicHeader image={hills}>
      <Text style={s.heading}>{t('language.title')}</Text>
    </ScenicHeader>
    <View style={[s.inner,s.grid]}>
      {getAppSupportedLanguages().map(lang=>{
        const active = selected === lang.code;
        return <Pressable accessibilityRole="button" accessibilityState={{selected:active}} accessibilityLabel={lang.nativeName} key={lang.code}
          onPress={()=>onChoose(lang.code)} style={({pressed})=>[s.language,{width: width>=650 ? '48.7%' : '100%'},active && s.active,pressed && s.pressed]}>
          <Text style={s.code}>{lang.code.toUpperCase()}</Text>
          <Text style={[s.label,{flex:1}]}>{lang.nativeName}</Text>
          {lang.nativeName!==lang.englishName && <Text style={s.translation}>{lang.englishName}</Text>}
          <Ionicons name={active?'checkmark-circle':'chevron-forward'} size={active?22:17} color={active?c.gold:c.textMuted}/>
        </Pressable>;
      })}
    </View>
  </ScrollView>;
}

function Next({label,onPress,rtl=false}: {label:string;onPress:()=>void;rtl?:boolean}) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({pressed})=>[s.primary,rtl && s.reverse,pressed&&s.pressed]}>
    <Text style={s.primaryText}>{label}</Text>
    <Ionicons name={rtl?'arrow-back':'arrow-forward'} size={20} color={c.background}/>
  </Pressable>;
}

export function SafetyAwarenessScreen({language='en',onNext}: {language?:MobileLanguage;onNext:()=>void}) {
  const data=getMobileSafetyContent(language);
  const rtl=language==='ar';
  return <View style={s.full}>
    <ScrollView contentContainerStyle={{paddingBottom:10}} showsVerticalScrollIndicator={false}>
      <ScenicHeader image={fort}>
        <Text style={s.kicker}>{data.badge.toUpperCase()}</Text>
        <Text style={s.heading}>{data.title}</Text>
      </ScenicHeader>
      <View style={s.inner}>
        <Text style={[s.body,{marginBottom:8}]}>{data.text}</Text>
        {data.alerts.map(a=><View key={a.title} style={[s.alert,rtl&&s.reverse]}>
          <View style={s.symbol}><MaterialCommunityIcons name={a.icon as keyof typeof MaterialCommunityIcons.glyphMap} size={24} color={c.gold}/></View>
          <View style={{flex:1,gap:4}}><Text style={s.label}>{a.title}</Text><Text style={s.body}>{a.text}</Text></View>
        </View>)}
      </View>
    </ScrollView>
    <View style={[s.inner,{paddingVertical:14}]}><Next label={data.button} onPress={onNext} rtl={rtl}/></View>
  </View>;
}

export function OnboardingScreen({index,language='en',onNext,onSkip,t}: {index:number;language?:MobileLanguage;onNext:()=>void;onSkip:()=>void;t:(key:MobileTranslationKey)=>string}) {
  const slides=getMobileOnboardingSlides(language);
  const i=Math.min(index,slides.length-1);
  const slide=slides[i];
  const rtl=language==='ar';
  const {width,height}=useWindowDimensions();
  return <ImageBackground style={s.full} imageStyle={{width:"100%",height:"100%"}} source={scenes[i]}>
    <LinearGradient colors={['#021612ad','#0016110a','#00161114','#041c18eb',c.background]} locations={[0,.2,.39,.79,1]} style={StyleSheet.absoluteFill}/>
    <View style={[s.line,s.top]}><Brand/><Pressable accessibilityRole="button" onPress={onSkip} style={s.skip}><Text style={s.small}>{t('onboarding.skip')}</Text></Pressable></View>
    <ScrollView contentContainerStyle={s.slide} showsVerticalScrollIndicator={false}>
      <View style={[s.inner,{paddingTop:height*.2,paddingBottom:24}]}>
        <View style={s.line}><Ionicons name="location-outline" size={16} color={c.gold}/><Text style={s.kicker}>{places[i].toUpperCase()} · SRI LANKA</Text></View>
        <Text style={[s.title,{fontSize: width<360?28:width>=650?50:34},rtl&&s.right]}>{slide.title}</Text>
        <Text style={[s.body,{color:'#ebf2ec',fontSize:16,lineHeight:24},rtl&&s.right]}>{slide.text}</Text>
      </View>
    </ScrollView>
    <View style={[s.inner,s.line,rtl&&s.reverse,{paddingBottom:24}]}>
      <View style={[s.line,{flex:1},rtl&&s.reverse]}>{slides.map((_,j)=><View key={j} style={[s.dot,j===i&&s.current]}/>)}</View>
      <Next label={t(i===slides.length-1?'onboarding.start':'onboarding.next')} onPress={onNext} rtl={rtl}/>
    </View>
  </ImageBackground>;
}

export function LoginPreviewScreen({ language = 'en', onContinue }: { language?: MobileLanguage; onContinue: () => void; t?: (key: MobileTranslationKey) => string }) {
  const login = getMobileLoginContent(language);
  const extra = getExtraCopy(language);
  const rtl = language === 'ar';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [notice, setNotice] = useState('');
  const social = useSocialAuth(() => {
    onContinue();
  });
  const anyBusy = isLoading || social.appleBusy || social.googleBusy;

  const handlePasswordReset = async () => {
    setStatus('');
    setNotice('');
    if (!email.trim()) {
      setStatus(language === 'fr' ? 'Entrez d’abord votre adresse e-mail.' : 'Enter your email address above first.');
      return;
    }
    setIsLoading(true);
    try {
      await mobileSendPasswordReset(email.trim());
      setNotice(
        language === 'fr'
          ? 'Lien de réinitialisation envoyé à votre adresse e-mail.'
          : 'Password reset link sent to your email address.',
      );
    } catch (error) {
      setStatus(error instanceof Error ? error.message : login.failed);
    } finally {
      setIsLoading(false);
    }
  };

  const authenticate = async (mode: 'signin' | 'signup' | 'preview') => {
    setIsLoading(true);
    setStatus('');
    setNotice('');
    social.clearSocialError();
    try {
      if (mode === 'preview') {
        await continueAsPreview(email || 'guest@ceylonroyaltravels.com');
      } else if (!email.trim() || password.length < 6) {
        setStatus(login.validation);
        setIsLoading(false);
        return;
      } else if (mode === 'signup') {
        await mobileSignUp(email.trim(), password);
      } else {
        await mobileSignIn(email.trim(), password);
      }
      onContinue();
    } catch (error) {
      setStatus(error instanceof Error && error.message ? error.message : login.failed);
    } finally {
      setIsLoading(false);
    }
  };

  const [reveal,setReveal]=useState(false);
  const configured=hasMobileFirebaseConfig();
  return <KeyboardAvoidingView style={s.full} behavior={Platform.OS==='ios'?'padding':undefined}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingBottom:24}}>
      <ScenicHeader image={rock}>
        <Text style={[s.heading,rtl&&s.right]}>{login.kicker}</Text>
      </ScenicHeader>
      <View style={[s.inner,{gap:16}]}>
        {configured && <>
          <Text style={[s.body,rtl&&s.right]}>{language==='en'?'Sign in to keep your trips together across devices.':login.title}</Text>
          <View style={{gap:8}}>
            <Text style={s.small}>{login.emailPlaceholder}</Text>
            <View style={s.field}><Ionicons name="mail-outline" size={20} color={c.textMuted}/>
              <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" autoCorrect={false} keyboardType="email-address" placeholder="you@example.com" accessibilityLabel={login.emailPlaceholder} placeholderTextColor={c.textFaint} style={[s.input,rtl&&s.right]}/>
            </View>
          </View>
          <View style={{gap:8}}>
            <Text style={s.small}>{login.passwordPlaceholder}</Text>
            <View style={s.field}><Ionicons name="lock-closed-outline" size={20} color={c.textMuted}/>
              <TextInput value={password} onChangeText={setPassword} secureTextEntry={!reveal} autoCapitalize="none" autoComplete="current-password" accessibilityLabel={login.passwordPlaceholder} placeholder="••••••••" placeholderTextColor={c.textFaint} style={[s.input,rtl&&s.right]}/>
              <Pressable accessibilityRole="button" accessibilityLabel={reveal?'Hide password':'Show password'} style={s.eye} onPress={()=>setReveal(v=>!v)}>
                <Ionicons name={reveal?'eye-off-outline':'eye-outline'} size={21} color={c.textMuted}/>
              </Pressable>
            </View>
          </View>
          {status ? <Text accessibilityRole="alert" style={{color:'#ffb1a8'}}>{status}</Text>:null}
          {social.socialError ? <Text accessibilityRole="alert" style={{color:'#ffb1a8'}}>{social.socialError}</Text>:null}
          {notice ? <Text accessibilityLiveRegion="polite" style={{color:'#7ce8d8'}}>{notice}</Text>:null}
          <Pressable accessibilityRole="button" disabled={anyBusy} onPress={()=>authenticate('signin')} style={s.primary}>
            {isLoading?<ActivityIndicator color={c.background}/>:<Text style={s.primaryText}>{login.signIn}</Text>}
          </Pressable>
          <Pressable accessibilityRole="button" disabled={anyBusy} onPress={()=>void handlePasswordReset()} style={s.secondary}>
            <Text style={[s.small,{color:c.textMuted,textDecorationLine:'underline'}]}>
              {language==='fr'?'Mot de passe oublié ?':'Forgot password?'}
            </Text>
          </Pressable>
          {social.showAppleButton ? (
            <AppleSignInButton
              disabled={anyBusy}
              onPress={() => {
                setStatus('');
                void social.signInWithApple();
              }}
            />
          ) : null}
          {social.showGoogleButton ? (
            <Pressable
              accessibilityRole="button"
              disabled={anyBusy}
              onPress={() => {
                setStatus('');
                void social.signInWithGoogle();
              }}
              style={[s.google, anyBusy && { opacity: 0.65 }]}
            >
              <Ionicons name="logo-google" size={19} color={c.background} />
              <Text style={s.primaryText}>{social.googleBusy ? extra.signingInGoogle : extra.continueWithGoogle}</Text>
            </Pressable>
          ) : null}
          <Pressable accessibilityRole="button" disabled={anyBusy} onPress={()=>authenticate('signup')} style={s.secondary}><Text style={[s.label,{color:c.gold}]}>{login.createAccount}</Text></Pressable>
        </>}
        <Pressable accessibilityRole="button" disabled={anyBusy} onPress={()=>authenticate('preview')} style={[s.secondary,s.guest]}>
          <Text style={s.label}>{login.continue}</Text><Ionicons name={rtl?'arrow-back':'arrow-forward'} size={17} color={c.gold}/>
        </Pressable>
      </View>
    </ScrollView>
  </KeyboardAvoidingView>;
}

const s=StyleSheet.create({
  full:{flex:1,backgroundColor:c.background},
  center:{alignItems:'center',justifyContent:'center'},
  line:{flexDirection:'row',alignItems:'center',gap:10},
  reverse:{flexDirection:'row-reverse'},
  right:{textAlign:'right'},
  wordmark:{color:'#fff5dd',fontFamily:f.display,fontSize:22},
  brandSub:{color:c.goldSoft,fontFamily:f.uiBold,fontSize:8,letterSpacing:2.1,marginTop:2},
  pressed:{opacity:.76},
  header:{overflow:"hidden",paddingHorizontal:22,paddingTop:22,justifyContent:'space-between'},
  headingBlock:{paddingTop:40,paddingBottom:15,gap:6,width:'100%',maxWidth:636,alignSelf:'center'},
  heading:{fontFamily:f.display,fontSize:34,color:'#fffaf0'},
  inner:{width:'100%',maxWidth:680,alignSelf:'center',paddingHorizontal:22},
  grid:{flexDirection:'row',flexWrap:'wrap',gap:10},
  language:{minHeight:62,gap:12,paddingHorizontal:14,borderRadius:16,backgroundColor:'#0d2b25',flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:c.border},
  active:{borderColor:c.gold,backgroundColor:'#18372b'},
  code:{fontFamily:f.uiBold,fontSize:12,color:c.gold,width:28},
  translation:{fontFamily:f.ui,fontSize:12,color:c.textMuted},
  label:{fontFamily:f.uiSemiBold,fontSize:16,color:c.text},
  small:{fontFamily:f.uiSemiBold,fontSize:14,color:c.text},
  body:{fontFamily:f.ui,fontSize:14,lineHeight:21,color:c.textMuted},
  alert:{flexDirection:'row',alignItems:'center',gap:14,paddingVertical:16,borderBottomWidth:1,borderColor:c.border},
  symbol:{width:46,height:46,borderRadius:16,backgroundColor:'#193930',alignItems:'center',justifyContent:'center'},
  primary:{minHeight:52,flexShrink:1,paddingHorizontal:25,paddingVertical:12,borderRadius:28,backgroundColor:c.gold,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:12},
  primaryText:{fontFamily:f.uiBold,fontSize:15,color:c.background,flexShrink:1},
  top:{justifyContent:'space-between',paddingHorizontal:22,paddingTop:18},
  skip:{minHeight:44,minWidth:64,alignItems:'center',justifyContent:'center',borderRadius:24,backgroundColor:'#041c1877',paddingHorizontal:12},
  slide:{flexGrow:1,justifyContent:'flex-end'},
  title:{fontFamily:f.display,color:'#fffaf0',marginTop:14,marginBottom:12},
  kicker:{fontFamily:f.uiBold,color:c.goldSoft,fontSize:11,letterSpacing:1.8},
  dot:{width:7,height:7,borderRadius:5,backgroundColor:'#698078'},
  current:{width:23,backgroundColor:c.gold},
  field:{flexDirection:'row',gap:12,alignItems:'center',paddingLeft:16,paddingRight:6,borderWidth:1,borderColor:'#325149',backgroundColor:'#0f2b26',borderRadius:15},
  input:{minWidth:0,flex:1,fontFamily:f.ui,fontSize:16,minHeight:52,color:c.text},
  eye:{width:44,height:48,alignItems:'center',justifyContent:'center'},
  google:{flexDirection:'row',gap:12,minHeight:52,backgroundColor:'#f6f5ec',borderRadius:28,alignItems:'center',justifyContent:'center'},
  secondary:{minHeight:44,alignItems:'center',justifyContent:'center'},
  guest:{flexDirection:'row',gap:10,borderTopWidth:1,borderColor:c.border,paddingTop:14},
});
