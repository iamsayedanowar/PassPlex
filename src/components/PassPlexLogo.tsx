import React from 'react';

interface PassPlexLogoProps {
  className?: string;
}

/**
 * PassPlex horizontal lockup ("Woven P" symbol + custom geometric wordmark),
 * matching brand/digital/passplex-horizontal-dark.svg while adapting to light/dark themes.
 */
export const PassPlexLogo: React.FC<PassPlexLogoProps> = ({ className = 'h-4 w-auto' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="63 62 724 132"
    className={className}
    role="img"
    aria-label="PassPlex"
  >
    <g id="symbol" transform="translate(36, 48) scale(0.625)">
      <path className="fill-foreground" d="M44 24 H84 V94 H44 Z" />
      <path
        className="fill-[#10B981] dark:fill-primary"
        d="M102 24 H188 L212 48 V124 L188 148 H44 V112 H172 V60 H102 Z"
      />
      <path className="fill-foreground" d="M44 166 H84 V232 H44 Z" />
    </g>
    <g id="wordmark">
      <path
        className="fill-foreground"
        fillRule="evenodd"
        d="M244 72 H282 A32 32 0 0 1 282 136 H262 V184 H244 Z M262 88 H280 A16 16 0 0 1 280 120 H262 Z"
      />
      <path
        className="fill-foreground"
        fillRule="evenodd"
        d="M367 102 H384 V184 H367 V172 C361 181 353 186 344 186 C329 186 320 171 320 143 C320 115 329 100 344 100 C353 100 361 105 367 114 Z M367 143 C367 124 360 114 351 114 C342 114 336 124 336 143 C336 162 342 172 351 172 C360 172 367 162 367 143 Z"
      />
      <path
        className="fill-foreground"
        d="M447 117 L433 124 C431 116 426 113 420 113 C414 113 411 116 411 121 C411 126 415 129 427 133 C442 138 450 146 450 161 C450 176 438 186 422 186 C407 186 397 177 396 162 L411 156 C412 166 417 172 424 172 C430 172 434 168 434 162 C434 156 429 152 417 148 C403 143 397 135 397 122 C397 108 408 100 422 100 C435 100 444 106 447 117 Z"
      />
      <path
        className="fill-foreground"
        d="M511 117 L497 124 C495 116 490 113 484 113 C478 113 475 116 475 121 C475 126 479 129 491 133 C506 138 514 146 514 161 C514 176 502 186 486 186 C471 186 461 177 460 162 L475 156 C476 166 481 172 488 172 C494 172 498 168 498 162 C498 156 493 152 481 148 C467 143 461 135 461 122 C461 108 472 100 486 100 C499 100 508 106 511 117 Z"
      />
      <path
        className="fill-[#059669] dark:fill-[#10B981]"
        fillRule="evenodd"
        d="M536 72 H574 A32 32 0 0 1 574 136 H554 V184 H536 Z M554 88 H572 A16 16 0 0 1 572 120 H554 Z"
      />
      <path className="fill-[#059669] dark:fill-[#10B981]" d="M616 72 H633 V184 H616 Z" />
      <path
        className="fill-[#059669] dark:fill-[#10B981]"
        fillRule="evenodd"
        d="M708 148 H662 C663 164 670 172 680 172 C688 172 693 168 696 162 L707 169 C701 180 691 186 679 186 C659 186 646 170 646 143 C646 117 659 100 678 100 C697 100 708 116 708 141 Z M662 135 H692 C691 121 686 113 678 113 C669 113 663 121 662 135 Z"
      />
      <path
        className="fill-[#059669] dark:fill-[#10B981]"
        d="M720 102 H739 L753.17 126.55 L767.34 102 H786.34 L762.67 143 L786.34 184 H767.34 L753.17 159.45 L739 184 H720 L743.67 143 Z"
      />
    </g>
  </svg>
);
