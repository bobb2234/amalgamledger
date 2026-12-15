import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import { APP_DISCLAIMER } from '@/lib/rules/text/disclaimer'

const styles = StyleSheet.create({ page: { padding: 36, fontSize: 9 }, row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#DCE3E7', paddingVertical: 6 }, field: { width: '45%' }, value: { width: '55%' }, footer: { position: 'absolute', bottom: 18, left: 36, right: 36, fontSize: 7, color: '#5A6B75' } })

export function AuthorityAnswerSheet({ authorityName }: { authorityName: string }) {
  return <Document><Page size="A4" style={styles.page}><Text style={{ fontSize: 16, marginBottom: 10 }}>Authority Answer Sheet</Text><Text style={{ marginBottom: 12 }}>Authority: {authorityName}. Transcribe these answers into the authority form or portal. AmalgamLedger does not submit reports.</Text>{['Facility name','Physical address','Owner name(s)','Operator name(s)','Separator make/model','BMP certifications','Signer name/capacity'].map((field) => <View key={field} style={styles.row}><Text style={styles.field}>{field}</Text><Text style={styles.value}>Prepared from clinic record</Text></View>)}<Text style={styles.footer}>{APP_DISCLAIMER}</Text></Page></Document>
}
