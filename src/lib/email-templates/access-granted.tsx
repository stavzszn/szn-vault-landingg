import * as React from 'react'
import { Body, Button, Container, Head, Heading, Hr, Html, Img, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

const SIGNUP_URL = 'https://sznvault.com/auth?mode=signup'
const DISCORD_URL = 'https://discord.gg/MkHv3SSGZ3'

const AccessEmail = () => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Welcome to SZN VAULT — your access is ready</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src="https://sznvault.com/logo.png" width="56" height="56" alt="SZNVAULT" style={{ margin: '0 auto 12px' }} />
        <Heading style={h1}>Welcome to SZN VAULT</Heading>
        <Text style={text}>Thanks for your purchase. Your access is now linked to this email address.</Text>
        <Heading as="h2" style={h2}>How to get access</Heading>
        <Text style={step}><b>1.</b> Go to sznvault.com and choose Sign up.</Text>
        <Text style={step}><b>2.</b> Use this same email address and pick a password.</Text>
        <Text style={step}><b>3.</b> Confirm your email, then log in to unlock all the tools.</Text>
        <Section style={{ textAlign: 'center', margin: '28px 0 12px' }}>
          <Button href={SIGNUP_URL} style={primaryBtn}>Create your account</Button>
        </Section>
        <Hr style={hr} />
        <Text style={text}>Join the community for updates, help and new workflows.</Text>
        <Section style={{ textAlign: 'center', margin: '12px 0' }}>
          <Button href={DISCORD_URL} style={discordBtn}>Join our Discord</Button>
        </Section>
        <Text style={small}>Already have an account with this email? Just log in.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: AccessEmail,
  subject: 'Your SZN VAULT access is ready',
  displayName: 'Access granted',
  previewData: {},
} satisfies TemplateEntry

const font = 'Inter, Helvetica, Arial, sans-serif'
const main = { backgroundColor: '#ffffff', fontFamily: font }
const container = { maxWidth: '520px', margin: '0 auto', padding: '32px 24px', textAlign: 'center' as const }
const h1 = { fontSize: '26px', fontWeight: 800, color: '#000000', margin: '0 0 12px' }
const h2 = { fontSize: '16px', fontWeight: 800, color: '#000000', margin: '28px 0 8px', textAlign: 'left' as const }
const text = { fontSize: '15px', color: '#3a3a3a', lineHeight: '22px', margin: '0 0 12px' }
const step = { ...text, textAlign: 'left' as const, margin: '0 0 6px' }
const primaryBtn = { backgroundColor: '#000000', color: '#ffffff', fontSize: '14px', fontWeight: 700, padding: '14px 28px', borderRadius: '8px', textDecoration: 'none' }
const discordBtn = { backgroundColor: '#5865F2', color: '#ffffff', fontSize: '14px', fontWeight: 700, padding: '12px 26px', borderRadius: '8px', textDecoration: 'none' }
const hr = { borderColor: '#CFCFD3', margin: '28px 0 20px' }
const small = { fontSize: '12px', color: '#8C8889', marginTop: '20px' }
