import { hubspot, Button, Text, Divider, Flex, Alert, LoadingSpinner } from '@hubspot/ui-extensions';
import { useState } from 'react';

const NGROK_URL = 'https://drainable-similarly-arise.ngrok-free.dev';
const DEAL_ID = '329290029801';

hubspot.extend(({ context }) => (
  <ContactCard context={context} />
));

const ContactCard = ({ context }: { context: any }) => {
  const contactId = context.crm.objectId;

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAssociate = async () => {
    console.log('1. Button clicked');
    console.log('2. contactId:', contactId);
    console.log('3. NGROK_URL:', NGROK_URL);
    
    setLoading(true);
    setSuccess(false);
    setError(null);

    try {
      console.log('4. About to call hubspot.fetch...');
      
      const response = await hubspot.fetch(`${NGROK_URL}/associate-deal`, {
        method: 'POST',
        body: { contactId },
      });

      console.log('5. Got response:', response);
      console.log('6. response.ok:', response.ok);
      console.log('7. response.status:', response.status);

      const data = await response.json();
      console.log('8. response data:', data);

      if (!response.ok) {
        throw new Error((data as any).error || 'Something went wrong');
      }

      console.log('9. SUCCESS!');
      setSuccess(true);

    } catch (err: unknown) {
      console.log('10. ERROR caught:', err);
      setError(err instanceof Error ? err.message : 'Failed to associate deal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex direction="column" gap="md">
      <Text format={{ fontWeight: 'bold' }}>Associate Deal</Text>
      <Text>Contact ID: {contactId}</Text>
      <Text>Deal ID: {DEAL_ID}</Text>
      <Divider />
      <Button onClick={handleAssociate} variant="primary" disabled={loading}>
        {loading ? 'Associating...' : 'Associate Deal'}
      </Button>
      {loading && <LoadingSpinner label="Calling server..." />}
      {success && (
        <Alert title="Success" variant="success">
          Deal {DEAL_ID} has been associated with this contact!
        </Alert>
      )}
      {error && (
        <Alert title="Error" variant="error">
          {error}
        </Alert>
      )}
    </Flex>
  );
};
