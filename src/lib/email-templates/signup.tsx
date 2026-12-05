import * as React from 'react'
import type { TemplateEntry } from './registry'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  Text,
} from '@react-email/components'

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  recipient: string
  confirmationUrl: string
}

export const SignupEmail = ({
  siteName,
  siteUrl,
  recipient,
  confirmationUrl,
}: SignupEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head>
      <style>{darkModeCss}</style>
    </Head>
    <Preview>Confirm your email for {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src="https://sznvault.com/logo.png" width="52" height="52" alt="SZNVAULT" style={{ margin: '0 auto 10px', borderRadius: '12px' }} />
        <Text style={{ textAlign: 'center' as const, fontSize: '13px', fontWeight: 800, letterSpacing: '4px', color: '#000000', margin: '0 0 32px' }}>SZNVAULT</Text>
        <Heading style={h1}>Confirm your email</Heading>
        <Text style={text}>
          Thanks for signing up for{' '}
          <Link href={siteUrl} style={link}>
            <strong>{siteName}</strong>
          </Link>
          !
        </Text>
        <Text style={text}>
          Please confirm your email address (
          <Link href={`mailto:${recipient}`} style={link}>
            {recipient}
          </Link>
          ) by clicking the button below:
        </Text>
        <Button className="dm-btn" style={button} href={confirmationUrl}>
          Verify Email
        </Button>
        <Text style={footer}>
          If you didn't create an account, you can safely ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: SignupEmail,
  subject: 'Confirm your SZNVAULT account',
  displayName: 'Confirm signup',
  previewData: {
    siteName: 'SZNVAULT',
    siteUrl: 'https://sznvault.com',
    recipient: 'buyer@example.test',
    confirmationUrl: 'https://sznvault.com/account',
  },
} satisfies TemplateEntry

export default SignupEmail

const main = { backgroundColor: '#ffffff', fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" }
const container = { maxWidth: '480px', margin: '0 auto', padding: '40px 28px', border: '1px solid #CFCFD3', borderRadius: '20px' }
const h1 = {
  fontSize: '28px',
  fontWeight: 800 as const,
  letterSpacing: '-0.5px',
  textAlign: 'center' as const,
  color: '#000000',
  margin: '0 0 20px',
}
const text = {
  fontSize: '14px',
  color: '#8C8889',
  lineHeight: '1.5',
  margin: '0 0 25px',
}
const link = { color: 'inherit', textDecoration: 'underline' }
const button = {
  backgroundColor: '#000000',
  color: '#ffffff',
  fontSize: '14px',
  border: '1px solid #000000',
  borderRadius: '999px',
  padding: '14px 28px',
  fontWeight: 700 as const,
  letterSpacing: '1px',
  display: 'block',
  textAlign: 'center' as const,
  textDecoration: 'none',
}
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
// Rendered as a text child, which React may HTML-escape: keep this CSS free of >, &, and quotes.
const darkModeCss = `
  @media (prefers-color-scheme: dark) {
    .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
  }
  [data-ogsc] .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
  [data-ogsb] .dm-btn { background-color: #ffffff !important; color: #000000 !important; }
`
