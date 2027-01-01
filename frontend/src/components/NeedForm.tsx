import styled from '@emotion/styled';
import type { KeyboardEvent, RefObject, SubmitEvent } from 'react';
import { EXAMPLE_NEEDS } from '@/hooks/savedExamples';
import type { useNeedSearch } from '@/hooks/useNeedSearch';
import { COLORS, DESKTOP_QUERY } from '@/theme';

interface NeedFormProps {
  search: ReturnType<typeof useNeedSearch>;
  boxRef: RefObject<HTMLDivElement | null>;
  isReady: boolean;
  onSubmit: (need: string) => void;
}

export function NeedForm({ search, boxRef, isReady, onSubmit }: NeedFormProps) {
  const { need, message, isInvalid, isThinking, changeNeed } = search;

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    if (!isThinking) onSubmit(need);
  };

  return (
    <Form onSubmit={handleSubmit} noValidate>
      <Question>
        <label htmlFor="need">What do you need help with?</label>
      </Question>
      <Box data-invalid={isInvalid} ref={boxRef}>
        <Input
          id="need"
          rows={1}
          value={need}
          disabled={!isReady}
          placeholder="Describe it in a sentence"
          aria-invalid={isInvalid}
          aria-describedby="need-message need-privacy"
          onChange={(event) => changeNeed(event.target.value)}
          onKeyDown={submitOnEnter}
        />
        <SubmitButton
          type="submit"
          disabled={!isReady}
          aria-disabled={isThinking}
        >
          {isThinking ? 'Searching' : 'Find a service'}
        </SubmitButton>
      </Box>
      <Privacy id="need-privacy">
        Your text is sent to an AI service to find a match. Please don&apos;t
        include personal details.
      </Privacy>
      <Message id="need-message" data-invalid={isInvalid}>
        {message}
      </Message>
      <Examples aria-label="Examples">
        {EXAMPLE_NEEDS.map((example) => (
          <li key={example}>
            <ExampleButton
              type="button"
              disabled={!isReady}
              onClick={() => onSubmit(example)}
            >
              {example}
            </ExampleButton>
          </li>
        ))}
      </Examples>
    </Form>
  );
}

function submitOnEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
  if (event.key !== 'Enter' || event.shiftKey) return;
  if (event.nativeEvent.isComposing) return;
  event.preventDefault();
  event.currentTarget.form?.requestSubmit();
}

const Form = styled.form`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const Question = styled.h1`
  align-self: flex-start;
  max-width: 7.5em;
  margin: 0 0 22px;
  font-size: clamp(26px, 8.4vw, 33px);
  font-weight: 600;
  line-height: 1.12;
  letter-spacing: -0.025em;
  color: ${COLORS.ink};

  @media ${DESKTOP_QUERY} {
    align-self: center;
    max-width: none;
    margin-bottom: 20px;
    font-size: 40px;
  }
`;

const Box = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  box-sizing: border-box;
  width: 100%;
  max-width: 680px;
  padding: 6px;
  border: 2px solid ${COLORS.ink};
  background: ${COLORS.surface};

  &:focus-within {
    outline: 3px solid ${COLORS.accent};
    outline-offset: 2px;
  }

  &[data-invalid='true'] {
    border-color: ${COLORS.accentText};
  }
`;

const Input = styled.textarea`
  flex: 1 1 240px;
  box-sizing: border-box;
  min-width: 0;
  min-height: 48px;
  max-height: 124px;
  padding: 12px 12px 10px;
  border: 0;
  outline: 0;
  background: none;
  font: inherit;
  font-size: 17px;
  line-height: 1.5;
  color: ${COLORS.ink};
  resize: none;
  field-sizing: content;

  &::placeholder {
    color: ${COLORS.text};
    opacity: 1;
  }
`;

const SubmitButton = styled.button`
  flex: 1 0 auto;
  min-width: 142px;
  min-height: 48px;
  padding: 0 20px;
  border: 0;
  background: ${COLORS.ink};
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  color: ${COLORS.surface};
  cursor: pointer;
  transition: background 150ms ease-out;

  &:hover {
    background: ${COLORS.accent};
    color: ${COLORS.ink};
  }

  &:disabled,
  &[aria-disabled='true'] {
    background: ${COLORS.text};
    color: ${COLORS.surface};
    cursor: default;
  }

  &:focus-visible {
    outline: 2.5px solid currentColor;
    outline-offset: -5px;
  }

  @media ${DESKTOP_QUERY} {
    flex-grow: 0;
  }
`;

const Privacy = styled.p`
  align-self: flex-start;
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 20px;
  color: ${COLORS.text};

  @media ${DESKTOP_QUERY} {
    align-self: center;
  }
`;

const Message = styled.p`
  align-self: flex-start;
  margin: 8px 0 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 24px;
  color: ${COLORS.ink};

  &[data-invalid='true'] {
    color: ${COLORS.accentText};
  }

  @media ${DESKTOP_QUERY} {
    align-self: center;
    min-height: 24px;
    margin: 2px 0 0;
  }
`;

const Examples = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 0 28px;
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;

  @media ${DESKTOP_QUERY} {
    flex-direction: row;
    justify-content: center;
  }
`;

const ExampleButton = styled.button`
  min-height: 44px;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  font-size: 15px;
  text-align: left;
  text-decoration: underline;
  text-decoration-color: ${COLORS.accent};
  text-decoration-thickness: 1.5px;
  text-underline-offset: 5px;
  color: ${COLORS.text};
  cursor: pointer;

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }

  &:hover:enabled {
    color: ${COLORS.accentText};
    text-decoration-color: currentColor;
  }

  &:focus-visible {
    outline: 2.5px solid ${COLORS.ink};
    outline-offset: 2px;
  }
`;
