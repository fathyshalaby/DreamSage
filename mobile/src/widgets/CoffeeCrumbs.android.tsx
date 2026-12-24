import { Box, Column, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, openURL, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { CrumbProps } from './types';

const CoffeeCrumbs = (props: CrumbProps) => {
  'widget';
  return (
    <Box modifiers={[openURL('nightcrumb://'), fillMaxSize(), background('#FFD24A'), cornerRadius(24), paddingAll(16)]}>
      <Column>
        <Text color="#35160B" style={{ fontSize: 18, fontWeight: '700' }}>{props.headline ?? 'No coffee yet'}</Text>
        <Text color="#35160B" style={{ fontSize: 13 }}>{props.detail ?? 'Log one to see how long it lasts'}</Text>
      </Column>
    </Box>
  );
};
export default createWidget('CoffeeCrumbs', CoffeeCrumbs, { headline: 'No coffee yet', detail: 'Log one to see how long it lasts' });
