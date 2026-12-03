import * as React from 'react'

import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Preview,
  Text,
} from '@react-email/components'

interface ReauthenticationEmailProps {
  token: string
}

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your verification code</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src="https://sznvault.com/logo.png" width="52" height="52" alt="SZNVAULT" style={{ margin: '0 auto 10px', borderRadius: '12px' }} />
        <Text style={{ textAlign: 'center' as const, fontSize: '13px', fontWeight: 800, letterSpacing: '4px', color: '#000000', margin: '0 0 32px' }}>SZNVAULT</Text>
        <Heading style={h1}>Confirm reauthentication</Heading>
        <Text style={text}>Use the code below to confirm your identity:</Text>
        <Text style={codeStyle}>{token}</Text>
        <Text style={footer}>
          This code will expire shortly. If you didn't request this, you can
          safely ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default ReauthenticationEmail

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
const codeStyle = {
  fontFamily: 'Courier, monospace',
  fontSize: '28px',
  fontWeight: 800 as const,
  letterSpacing: '-0.5px',
  textAlign: 'center' as const,
  color: '#000000',
  margin: '0 0 30px',
}
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
