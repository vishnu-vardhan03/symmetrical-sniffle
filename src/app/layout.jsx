import '../index.css'
import '../App.css'


export const metadata = {
  title: '4AT — Hero section',
  description: '4AT Consulting, AI, Academy, and Careers',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
