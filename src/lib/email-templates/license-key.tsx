import * as React from 'react'
import { Body, Button, Container, Head, Heading, Hr, Html, Img, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  licenseKey?: string
}

const SIGNUP_URL = 'https://sznvault.com/auth?mode=signup'
const DISCORD_URL = 'https://discord.gg/MkHv3SSGZ3'

const LicenseKeyEmail = ({ licenseKey }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Welcome to SZN VAULT — here is your licence key</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src="https://sznvault.com/logo.png" width="56" height="56" alt="SZNVAULT" style={{ margin: '0 auto 12px' }} />
        <Heading style={h1}>Welcome to SZN VAULT</Heading>
        <Text style={text}>Thanks for your purchase. This is your licence key:</Text>
        <Section style={keyBox}>
          <Text style={keyText}>{licenseKey || 'SZN••••••'}</Text>
        </Section>
        <Heading as="h2" style={h2}>How to get access</Heading>
        <Text style={step}><b>1.</b> Go to sznvault.com and choose Sign up.</Text>
        <Text style={step}><b>2.</b> Enter the email you bought with and your licence key above.</Text>
        <Text style={step}><b>3.</b> Pick a password and create your account to unlock all the tools.</Text>
        <Section style={{ textAlign: 'center', margin: '28px 0 12px' }}>
          <Button href={SIGNUP_URL} style={primaryBtn}>Create your account</Button>
        </Section>
        <Hr style={hr} />
        <Text style={text}>Join the community for updates, help and new workflows.</Text>
        <Section style={{ textAlign: 'center', margin: '12px 0' }}>
          <Button href={DISCORD_URL} style={discordBtn}>Join our Discord</Button>
        </Section>
        <Text style={small}>Keep this key private — it can only be used once.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: LicenseKeyEmail,
  subject: 'Your SZN VAULT access key',
  displayName: 'Licence key',
  previewData: { licenseKey: 'SZNA1B2C3D4E5F6G7H8' },
} satisfies TemplateEntry

const font = 'Inter, Helvetica, Arial, sans-serif'
const main = { backgroundColor: '#ffffff', fontFamily: font }
const container = { maxWidth: '520px', margin: '0 auto', padding: '32px 24px', textAlign: 'center' as const }
const h1 = { fontSize: '26px', fontWeight: 800, color: '#000000', margin: '0 0 12px' }
const h2 = { fontSize: '16px', fontWeight: 800, color: '#000000', margin: '28px 0 8px', textAlign: 'left' as const }
const text = { fontSize: '15px', color: '#3a3a3a', lineHeight: '22px', margin: '0 0 12px' }
const step = { ...text, textAlign: 'left' as const, margin: '0 0 6px' }
const keyBox = { backgroundColor: '#000000', borderRadius: '12px', padding: '22px 12px', margin: '8px 0' }
const keyText = { fontSize: '30px', fontWeight: 800, letterSpacing: '3px', color: '#ffffff', fontFamily: 'Menlo, Consolas, monospace', margin: 0, wordBreak: 'break-all' as const }
const primaryBtn = { backgroundColor: '#000000', color: '#ffffff', fontSize: '14px', fontWeight: 700, padding: '14px 28px', borderRadius: '8px', textDecoration: 'none' }
const discordBtn = { backgroundColor: '#5865F2', color: '#ffffff', fontSize: '14px', fontWeight: 700, padding: '12px 26px', borderRadius: '8px', textDecoration: 'none' }
const hr = { borderColor: '#CFCFD3', margin: '28px 0 20px' }
const small = { fontSize: '12px', color: '#8C8889', marginTop: '20px' }
