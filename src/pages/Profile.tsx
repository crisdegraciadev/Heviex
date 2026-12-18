import Page from '@/components/Page'
import PageHeader from '@/components/PageHeader'

export default function Profile() {
  return (
    <Page header={<PageHeader title="Perfil" />}>
      {/* Credits required by the RepDB free license (muscle and equipment icons) */}
      <footer className="text-muted-foreground py-section text-center text-small">
        <a href="https://repdb.co" target="_blank" rel="nofollow noopener" className="underline underline-offset-2">
          Exercise data by RepDB (repdb.co)
        </a>
      </footer>
    </Page>
  )
}
