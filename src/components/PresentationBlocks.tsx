import { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Building2,
  Coins,
  Cpu,
  Droplets,
  Factory,
  Flame,
  Globe2,
  Leaf,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { PresentationBlock } from '../types';
import { SpeakButton } from './SpeakButton';
import { InteractiveModel } from './InteractiveModels';
import { playTapSound } from '../utils/sound';

interface PresentationBlocksProps {
  blocks: PresentationBlock[];
  stepId: string;
}

export function PresentationBlocks({ blocks, stepId }: PresentationBlocksProps) {
  return (
    <div className="space-y-6">
      {blocks.map((block, idx) => {
        const key = `${stepId}-b-${idx}`;
        if (block.type === 'narrative') {
          return <NarrativeBlock key={key} block={block} blockId={key} />;
        }
        if (block.type === 'accordion') {
          return <AccordionBlock key={key} block={block} blockId={key} />;
        }
        if (block.type === 'tabs') {
          return <TabsBlock key={key} block={block} blockId={key} />;
        }
        if (block.type === 'carousel') {
          return <CarouselBlock key={key} block={block} blockId={key} />;
        }
        if (block.type === 'model') {
          return (
            <InteractiveModel
              key={key}
              modelId={block.modelId}
              title={block.title}
              caption={block.caption}
            />
          );
        }
        return null;
      })}
    </div>
  );
}

function NarrativeBlock({
  block,
  blockId,
}: {
  block: Extract<PresentationBlock, { type: 'narrative' }>;
  blockId: string;
}) {
  const fullText = `${block.title}. ${block.paragraphs.join(' ')} ${block.highlight || ''}`;

  return (
    <section className="apple-card rounded-2xl p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[#1D1D1F]">
          {block.title}
        </h3>
        <SpeakButton text={fullText} id={blockId} label="ฟังคำบรรยาย" />
      </div>
      <div className="mt-4 space-y-3.5 text-[15px] sm:text-base leading-[1.75] text-[#3A3A3C]">
        {block.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      {block.highlight && (
        <div className="mt-5 rounded-xl bg-[#F5F5F7] px-4 py-3.5 text-sm font-medium text-[#1D1D1F]">
          {block.highlight}
        </div>
      )}
    </section>
  );
}

function AccordionBlock({
  block,
  blockId,
}: {
  block: Extract<PresentationBlock, { type: 'accordion' }>;
  blockId: string;
}) {
  const [openId, setOpenId] = useState<string>(block.items[0]?.id ?? '');

  return (
    <section className="apple-card rounded-2xl p-5 sm:p-7">
      <div className="mb-4">
        <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[#1D1D1F]">
          {block.title}
        </h3>
        {block.subtitle && <p className="mt-1 text-sm text-[#6E6E73]">{block.subtitle}</p>}
      </div>

      <div className="divide-y divide-black/6 rounded-xl border border-black/8 overflow-hidden bg-[#FAFAFC]">
        {block.items.map((item) => {
          const isOpen = openId === item.id;
          const speechText = `${item.heading}. ${item.summary}. ${item.points.join(' ')}`;
          return (
            <div key={item.id} className="bg-white">
              <button
                type="button"
                onClick={() => {
                  void playTapSound();
                  setOpenId(isOpen ? '' : item.id);
                }}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition-colors hover:bg-[#F5F5F7]/70"
              >
                <div>
                  <p className="text-base font-semibold text-[#1D1D1F]">{item.heading}</p>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#6E6E73]">{item.summary}</p>
                </div>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#6E6E73] transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#0071E3]' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="border-t border-black/6 bg-[#FAFAFC] px-4 py-4">
                  <div className="mb-3 flex justify-end">
                    <SpeakButton text={speechText} id={`${blockId}-${item.id}`} label="ฟังหัวข้อนี้" />
                  </div>
                  <ul className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-[#3A3A3C]">
                    {item.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0071E3]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function TabsBlock({
  block,
  blockId,
}: {
  block: Extract<PresentationBlock, { type: 'tabs' }>;
  blockId: string;
}) {
  const [activeId, setActiveId] = useState<string>(block.tabs[0]?.id ?? '');
  const activeTab = block.tabs.find((t) => t.id === activeId) ?? block.tabs[0];

  if (!activeTab) return null;

  const speechText = `${activeTab.label}. ${activeTab.headline}. ${activeTab.description}. ${activeTab.bullets.join(' ')}`;

  return (
    <section className="apple-card rounded-2xl p-5 sm:p-7">
      <div className="mb-4">
        <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[#1D1D1F]">
          {block.title}
        </h3>
        {block.subtitle && <p className="mt-1 text-sm text-[#6E6E73]">{block.subtitle}</p>}
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#F5F5F7] p-1.5">
        {block.tabs.map((tab) => {
          const active = tab.id === activeTab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                void playTapSound();
                setActiveId(tab.id);
              }}
              className={`min-h-[40px] flex-1 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                active ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-xl border border-black/6 bg-[#FAFAFC] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h4 className="text-base sm:text-lg font-semibold text-[#1D1D1F]">
            {activeTab.headline}
          </h4>
          <SpeakButton text={speechText} id={`${blockId}-${activeTab.id}`} label="ฟังสรุปแท็บนี้" />
        </div>
        <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#48484A]">
          {activeTab.description}
        </p>
        <ul className="mt-4 space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-[#1D1D1F]">
          {activeTab.bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0071E3]" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
        {activeTab.example && (
          <div className="mt-4 rounded-xl bg-white px-4 py-3 text-xs sm:text-sm text-[#0071E3] border border-[#0071E3]/15">
            {activeTab.example}
          </div>
        )}
      </div>
    </section>
  );
}

function getCardVisual(visualType: string) {
  switch (visualType) {
    case 'capitalism':
      return { Icon: TrendingUp, bg: 'from-[#E8F3FF] to-[#F5F9FF]', tint: 'text-[#0071E3]' };
    case 'socialism':
      return { Icon: Scale, bg: 'from-[#EEF0FF] to-[#F7F8FF]', tint: 'text-[#5E5CE6]' };
    case 'mixed':
      return { Icon: Building2, bg: 'from-[#E7F8EE] to-[#F4FCF7]', tint: 'text-[#059669]' };
    case 'trade':
      return { Icon: Globe2, bg: 'from-[#E8F3FF] to-[#F5F9FF]', tint: 'text-[#0071E3]' };
    case 'invest':
      return { Icon: Factory, bg: 'from-[#EEF0FF] to-[#F7F8FF]', tint: 'text-[#5E5CE6]' };
    case 'tech':
      return { Icon: Cpu, bg: 'from-[#E6F7FA] to-[#F4FBFD]', tint: 'text-[#0284C7]' };
    case 'oil':
      return { Icon: Droplets, bg: 'from-[#FFF4E5] to-[#FFF9F0]', tint: 'text-[#D97706]' };
    case 'land':
      return { Icon: Sprout, bg: 'from-[#E7F8EE] to-[#F4FCF7]', tint: 'text-[#059669]' };
    case 'gold':
      return { Icon: Coins, bg: 'from-[#FEF6E0] to-[#FFFDF4]', tint: 'text-[#CA8A04]' };
    case 'coal':
      return { Icon: Flame, bg: 'from-[#F2F2F7] to-[#FAFAFC]', tint: 'text-[#48484A]' };
    case 'forest':
      return { Icon: Leaf, bg: 'from-[#E6F6EC] to-[#F3FBF6]', tint: 'text-[#16A34A]' };
    case 'retail':
      return { Icon: ShoppingBag, bg: 'from-[#E8F3FF] to-[#F5F9FF]', tint: 'text-[#0071E3]' };
    case 'imd':
      return { Icon: ShieldCheck, bg: 'from-[#EEF0FF] to-[#F7F8FF]', tint: 'text-[#4F46E5]' };
    case 'quality':
      return { Icon: Sparkles, bg: 'from-[#E8F3FF] to-[#F5F9FF]', tint: 'text-[#0071E3]' };
    case 'income':
      return { Icon: Coins, bg: 'from-[#E7F8EE] to-[#F4FCF7]', tint: 'text-[#059669]' };
    case 'production':
      return { Icon: Cpu, bg: 'from-[#E6F7FA] to-[#F4FBFD]', tint: 'text-[#0284C7]' };
    default:
      return { Icon: ShieldCheck, bg: 'from-[#E7F8EE] to-[#F4FCF7]', tint: 'text-[#059669]' };
  }
}

function CarouselBlock({
  block,
  blockId,
}: {
  block: Extract<PresentationBlock, { type: 'carousel' }>;
  blockId: string;
}) {
  const [index, setIndex] = useState(0);
  const total = block.cards.length;
  const current = block.cards[index] ?? block.cards[0];

  if (!current) return null;

  const { Icon, bg, tint } = getCardVisual(current.visualType);
  const speechText = `${current.title}. ${current.body}. ${current.caption}`;

  return (
    <section className="apple-card rounded-2xl p-5 sm:p-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[#1D1D1F]">
            {block.title}
          </h3>
          {block.subtitle && <p className="mt-1 text-sm text-[#6E6E73]">{block.subtitle}</p>}
        </div>
        <span className="font-mono text-xs font-medium text-[#6E6E73] tabular-nums">
          ใบที่ {index + 1} / {total}
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-black/8 bg-white">
        <div className={`grid grid-cols-1 md:grid-cols-12 items-stretch`}>
          {/* Visual Illustration Panel */}
          <div
            className={`md:col-span-4 flex flex-col items-center justify-center bg-gradient-to-br ${bg} p-6 min-h-[170px]`}
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-sm border border-black/5">
              <Icon className={`h-10 w-10 ${tint}`} />
            </div>
            <p className="mt-3 text-center text-xs font-medium text-[#48484A]">{current.kicker}</p>
          </div>

          {/* Content Panel */}
          <div className="md:col-span-8 flex flex-col justify-between p-5 sm:p-6">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h4 className="text-lg font-semibold text-[#1D1D1F]">{current.title}</h4>
                <SpeakButton text={speechText} id={`${blockId}-${current.id}`} label="ฟังการ์ดนี้" />
              </div>
              <p className="mt-3 text-sm sm:text-[15px] leading-[1.7] text-[#3A3A3C]">
                {current.body}
              </p>
            </div>
            <p className="mt-4 pt-3 border-t border-black/6 text-xs font-medium text-[#6E6E73]">
              {current.caption}
            </p>
          </div>
        </div>
      </div>

      {/* Carousel Controls */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            void playTapSound();
            setIndex((prev) => (prev - 1 + total) % total);
          }}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#F5F5F7] px-4 py-2 text-sm font-medium text-[#1D1D1F] hover:bg-[#E8E8ED] transition-colors whitespace-nowrap"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>ก่อนหน้า</span>
        </button>

        <div className="flex items-center gap-1.5">
          {block.cards.map((c, i) => (
            <button
              key={c.id}
              type="button"
              aria-label={`ไปยังการ์ดที่ ${i + 1}`}
              onClick={() => {
                void playTapSound();
                setIndex(i);
              }}
              className={`h-2 rounded-full transition-all ${
                i === index ? 'w-6 bg-[#0071E3]' : 'w-2 bg-[#D1D1D6] hover:bg-[#AEAEB2]'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            void playTapSound();
            setIndex((prev) => (prev + 1) % total);
          }}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0071E3] px-4 py-2 text-sm font-medium text-white hover:bg-[#0062C3] transition-colors whitespace-nowrap"
        >
          <span>ถัดไป</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
