import { Box, Column, Row, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, openURL, padding, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { QuickLogProps } from './types';

/** On Android a tap opens the app on that item, ready to save. */
const QuickLog = (props: QuickLogProps) => {
  'widget';
  const total = props.today ?? 0;
  const cell = (kind: string, label: string) => (
    <Box modifiers={[padding(3, 3, 3, 3)]}>
      <Box modifiers={[openURL(`nightcrumb://log?kind=${kind}`), background('#FFFFFF'), cornerRadius(14), padding(12, 10, 12, 10)]}>
        <Text color="#35160B" style={{ fontSize: 13, fontWeight: '500' }}>{label}</Text>
      </Box>
    </Box>
  );
  return (
    <Box modifiers={[fillMaxSize(), background('#C6DDF4'), cornerRadius(24), paddingAll(12)]}>
      <Column>
        <Row>{cell('coffee', 'Coffee')}{cell('sweet', 'Sweet')}</Row>
        <Row>{cell('fastfood', 'Fast food')}{cell('alcohol', 'Alcohol')}</Row>
        <Text color="#35160B" style={{ fontSize: 12 }}>{total === 0 ? 'Tap what you had' : `${total} logged today`}</Text>
      </Column>
    </Box>
  );
};
export default createWidget('QuickLog', QuickLog, { queue: [], today: 0 });
