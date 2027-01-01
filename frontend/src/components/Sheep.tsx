import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';

export type SheepMood = 'idle' | 'searching' | 'running';

interface SheepProps {
  mood: SheepMood;
  facing?: 1 | -1;
}

const WOOL = '#000000';
const FACE = '#ffffff';

export function Sheep({ mood, facing = 1 }: SheepProps) {
  return (
    <g aria-hidden="true" data-mood={mood}>
      <Turn style={{ transform: `scaleX(${facing})` }}>
        <g transform="scale(0.14) translate(-450 -755)">
          <Leap data-mood={mood}>
            <HindLeg
              data-mood={mood}
              data-side="far"
              d="M190,545 L118,556 C88,566 52,584 51,604 C50,624 72,633 98,629 C126,624 144,604 158,588 L210,600 Z"
            />
            <FrontLeg
              data-mood={mood}
              data-side="far"
              d="M700,372 L768,374 C796,364 830,362 843,384 C850,404 830,425 806,426 C788,426 776,420 762,420 L700,430 Z"
            />
            <HindLeg
              data-mood={mood}
              d="M200,590 L187,632 C172,662 138,698 137,721 C138,746 166,755 188,754 C204,753 211,742 211,724 C212,702 215,688 222,671 L270,620 Z"
            />
            <FrontLeg
              data-mood={mood}
              d="M700,400 L757,438 C764,470 796,484 824,488 C842,492 852,506 851,517 C846,538 808,555 788,553 C776,549 745,522 722,504 L660,490 Z"
            />
            <path
              fill={WOOL}
              d="M438,203 C360,188 290,202 270,263 C196,266 143,308 142,360 C142,380 148,392 155,402 C108,410 84,442 84,484 C85,514 98,540 118,556 L158,588 C178,592 180,600 180,612 L187,632 L222,671 C270,690 342,688 378,650 C452,662 518,646 548,590 C622,596 690,560 722,504 C742,490 756,462 757,438 C757,430 759,424 762,420 L770,374 C774,346 769,318 757,296 L690,230 L560,180 Z"
            />
            <Head data-mood={mood}>
              <path
                fill={WOOL}
                d="M415,170 C442,147 474,138 506,134 L600,150 L620,230 L500,230 L438,203 Z"
              />
              <path
                fill={WOOL}
                d="M732,140 C760,138 782,151 798,166 L769,190 C753,174 741,158 730,146 Z"
              />
              <path
                fill={FACE}
                d="M574,203 C572,180 584,158 604,142 L735,146 C752,160 766,176 771,192 C787,208 792,236 785,256 C783,284 772,299 752,299 C722,299 702,285 680,282 C662,280 646,284 630,281 C594,272 572,238 574,203 Z"
              />
              <path
                fill={FACE}
                d="M449,175 C474,150 524,128 588,163 C582,172 578,182 577,192 C556,206 524,214 492,207 C472,202 458,188 449,175 Z"
              />
              <path
                fill={WOOL}
                d="M505,136 C503,104 526,84 556,82 C564,48 600,36 628,50 C642,36 668,38 678,59 C716,54 742,82 740,112 C740,150 704,174 664,160 C654,148 642,139 628,140 C610,141 598,150 586,164 C560,148 532,142 505,136 Z"
              />
              <path
                fill={WOOL}
                d="M604,184 C604,172 622,172 634,174 C652,178 664,190 670,208 C656,194 642,188 628,187 C618,186 610,188 604,184 Z"
              />
              <Blink data-mood={mood}>
                <Gaze data-mood={mood}>
                  <circle cx="628" cy="190" r="13" fill={WOOL} />
                </Gaze>
              </Blink>
              <g fill="none" stroke={WOOL} strokeLinecap="round">
                <path
                  strokeWidth="8"
                  d="M737,215 C746,224 756,227 764,226 C770,225 775,222 778,218"
                />
                <path strokeWidth="10" d="M763,228 V262" />
                <path strokeWidth="7" d="M725,256 C736,265 754,266 777,264" />
              </g>
            </Head>
          </Leap>
        </g>
      </Turn>
    </g>
  );
}

const blink = keyframes`
  0%, 46%, 50%, 92%, 96%, 100% { transform: scaleY(1); }
  48%, 94% { transform: scaleY(0.1); }
`;

const glance = keyframes`
  0%, 26%, 44%, 66%, 100% { transform: translateX(0); }
  30%, 40% { transform: translateX(-11px); }
  70%, 84% { transform: translateX(14px); }
`;

const lookAround = keyframes`
  0%, 100% { transform: translateX(-12px); }
  40%, 60% { transform: translateX(18px); }
`;

const turnHead = keyframes`
  0%, 100% { transform: translate(-16px, 4px) rotate(-8deg); }
  40%, 60% { transform: translate(8px, 0) rotate(5deg); }
`;

const float = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-9px); }
`;

const leap = keyframes`
  from { transform: translateY(16px) rotate(7deg); }
  to { transform: translateY(-34px) rotate(-5deg); }
`;

const gatherHindLeg = keyframes`
  from { transform: rotate(-58deg); }
  to { transform: rotate(8deg); }
`;

const gatherFrontLeg = keyframes`
  from { transform: rotate(62deg); }
  to { transform: rotate(-8deg); }
`;

const Turn = styled.g`
  transition: transform 180ms ease-out;
`;

const Leap = styled.g`
  transform-origin: 450px 430px;
  animation: ${float} 3.4s ease-in-out infinite;

  &[data-mood='running'] {
    animation: ${leap} 190ms ease-in-out infinite alternate;
  }
`;

const Leg = styled.path`
  fill: ${WOOL};

  &[data-mood='running'] {
    animation-duration: 190ms;
    animation-timing-function: ease-in-out;
    animation-iteration-count: infinite;
    animation-direction: alternate;
  }

  &[data-side='far'] {
    animation-delay: -50ms;
  }
`;

const HindLeg = styled(Leg)`
  transform-origin: 215px 590px;

  &[data-mood='running'] {
    animation-name: ${gatherHindLeg};
  }
`;

const FrontLeg = styled(Leg)`
  transform-origin: 715px 430px;

  &[data-mood='running'] {
    animation-name: ${gatherFrontLeg};
  }
`;

const Head = styled.g`
  transform-origin: 610px 230px;
  transition: transform 200ms ease-out;

  &[data-mood='searching'] {
    animation: ${turnHead} 1.3s ease-in-out infinite;
  }
`;

const Blink = styled.g`
  transform-origin: 628px 183px;
  animation: ${blink} 5.6s ease-in-out infinite;
`;

const Gaze = styled.g`
  animation: ${glance} 7.4s ease-in-out infinite;

  &[data-mood='searching'] {
    animation: ${lookAround} 1.3s ease-in-out infinite;
  }

  &[data-mood='running'] {
    animation: none;
  }
`;
