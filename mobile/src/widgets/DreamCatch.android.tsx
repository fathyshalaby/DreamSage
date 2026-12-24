import { Box, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, openURL, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { DreamProps } from './types';

const DreamCatch = (props: DreamProps) => {
  'widget';
  return (
    <Box modifiers={[openURL('dreamsage://dream/new'), fillMaxSize(), background('#F0B3AE'), cornerRadius(24), paddingAll(16)]}>
      <Text color="#14233B" style={{ fontSize: 18, fontFamily: 'serif' }}>{props.prompt ?? 'What did you dream?'}</Text>
    </Box>
  );
};
export default createWidget('DreamCatch', DreamCatch, { prompt: 'What did you dream?' });
