import { useState } from 'react';
import { ArrowRight, BarChart3, Building2, Cpu, Factory, Globe2, ShieldCheck, Sliders, TrendingDown, TrendingUp } from 'lucide-react';
import { playTapSound } from '../utils/sound';

type ModelId =
  | 'economic-spectrum'
  | 'asia-interdependence'
  | 'resource-balance'
  | 'competition-imd'
  | 'trade-impact';

interface InteractiveModelProps {
  modelId: ModelId;
  title: string;
  caption: string;
}

export function InteractiveModel({ modelId, title, caption }: InteractiveModelProps) {
  return (
    <div className="apple-card rounded-2xl p-5 sm:p-6">
      <div className="mb-4 flex flex-col gap-1">
        <span className="text-xs font-medium text-[#0071E3]">แบบจำลองจำลองสถานการณ์</span>
        <h4 className="text-lg font-semibold tracking-tight text-[#1D1D1F]">{title}</h4>
        <p className="text-sm text-[#6E6E73]">{caption}</p>
      </div>

      {modelId === 'economic-spectrum' && <EconomicSpectrumModel />}
      {modelId === 'asia-interdependence' && <AsiaInterdependenceModel />}
      {modelId === 'resource-balance' && <ResourceBalanceModel />}
      {modelId === 'competition-imd' && <CompetitionImdModel />}
      {modelId === 'trade-impact' && <TradeImpactModel />}
    </div>
  );
}

function EconomicSpectrumModel() {
  const [mode, setMode] = useState<'capitalism' | 'mixed' | 'socialism'>('capitalism');

  const config = {
    capitalism: {
      label: 'ทุนนิยม (เสรีนิยม)',
      privateShare: 88,
      stateShare: 12,
      allocator: 'กลไกราคาและตลาดเสรี',
      owner: 'ภาคเอกชนเป็นเจ้าของทรัพย์สินและปัจจัยการผลิต',
      examples: 'สหรัฐอเมริกา, ยุโรปตะวันตก',
      color: '#0071E3',
      pros: 'เกิดแรงจูงใจสูง สินค้าหลากหลาย คุณภาพดี ราคาแข่งกันถูกลง',
      risk: 'เสี่ยงความเหลื่อมล้ำด้านรายได้และการผูกขาดหากรัฐไม่ดูแล',
    },
    mixed: {
      label: 'แบบผสม (Mixed)',
      privateShare: 62,
      stateShare: 38,
      allocator: 'กลไกราคา + รัฐแทรกแซงเพื่อความเป็นธรรม',
      owner: 'เอกชนถือครองทรัพย์สิน แต่รัฐดูแลสาธารณูปโภคสำคัญ',
      examples: 'ประเทศไทย, สิงคโปร์, ญี่ปุ่น',
      color: '#059669',
      pros: 'คล่องตัว แข่งขันได้ พร้อมระบบสวัสดิการและค่าแรงขั้นต่ำ',
      risk: 'ต้องใช้งบประมาณรัฐมาก และต้องกำกับดูแลอย่างมีประสิทธิภาพ',
    },
    socialism: {
      label: 'สังคมนิยม (วางแผนส่วนกลาง)',
      privateShare: 18,
      stateShare: 82,
      allocator: 'การวางแผน ปันส่วน และกำหนดราคาโดยรัฐ',
      owner: 'รัฐเป็นเจ้าของปัจจัยการผลิตหลักและควบคุมมรดก',
      examples: 'ลาว, เวียดนาม, เกาหลีเหนือ',
      color: '#6366F1',
      pros: 'ความเหลื่อมล้ำต่ำ ประชาชนได้รับสวัสดิการพื้นฐานเท่าเทียม',
      risk: 'ขาดแรงจูงใจคิดค้นนวัตกรรม และอาจเกิดภาวะขาดแคลนสินค้า',
    },
  }[mode];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F5F5F7] p-1.5">
        {(['capitalism', 'mixed', 'socialism'] as const).map((key) => {
          const labels = {
            capitalism: 'ทุนนิยม',
            mixed: 'แบบผสม',
            socialism: 'สังคมนิยม',
          };
          const active = mode === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                void playTapSound();
                setMode(key);
              }}
              className={`min-h-[40px] rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                active ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              {labels[key]}
            </button>
          );
        })}
      </div>

      {/* SVG Diagram */}
      <div className="rounded-xl border border-black/6 bg-[#FAFAFC] p-4 sm:p-5">
        <svg viewBox="0 0 640 200" className="w-full h-auto" role="img" aria-label="แผนภาพสัดส่วนบทบาทเอกชนและภาครัฐ">
          {/* Background track */}
          <rect x="30" y="34" width="580" height="32" rx="16" fill="#E5E5EA" />
          {/* Private bar */}
          <rect
            x="30"
            y="34"
            width={(580 * config.privateShare) / 100}
            height="32"
            rx="16"
            fill={config.color}
            style={{ transition: 'width 350ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
          <text x="36" y="22" fontSize="13" fontWeight="600" fill="#1D1D1F">
            บทบาทภาคเอกชน {config.privateShare}%
          </text>
          <text x="610" y="22" fontSize="13" fontWeight="600" fill="#48484A" textAnchor="end">
            บทบาทภาครัฐ {config.stateShare}%
          </text>

          {/* Nodes */}
          <rect x="30" y="92" width="180" height="86" rx="14" fill="#FFFFFF" stroke="#E5E5EA" />
          <text x="48" y="118" fontSize="12" fill="#6E6E73">ผู้ถือครองทรัพยากร</text>
          <text x="48" y="142" fontSize="13" fontWeight="600" fill="#1D1D1F">
            {mode === 'capitalism' ? 'เอกชนเต็มรูปแบบ' : mode === 'mixed' ? 'เอกชน + รัฐร่วมดูแล' : 'รัฐเป็นเจ้าของหลัก'}
          </text>
          <text x="48" y="164" fontSize="11" fill="#6E6E73">
            {mode === 'capitalism' ? 'สืบทอดมรดกเสรี' : mode === 'mixed' ? 'รัฐคุมไฟฟ้า-ถนน-ประปา' : 'ควบคุมการโอนมรดก'}
          </text>

          <path d="M 218 135 L 244 135" stroke={config.color} strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="244,130 254,135 244,140" fill={config.color} />

          <rect x="260" y="92" width="180" height="86" rx="14" fill="#FFFFFF" stroke="#E5E5EA" />
          <text x="278" y="118" fontSize="12" fill="#6E6E73">กลไกจัดสรรทรัพยากร</text>
          <text x="278" y="142" fontSize="13" fontWeight="600" fill="#1D1D1F">
            {mode === 'capitalism' ? 'กลไกราคา & ตลาด' : mode === 'mixed' ? 'ราคา + แทรกแซงรัฐ' : 'วางแผนจากส่วนกลาง'}
          </text>
          <text x="278" y="164" fontSize="11" fill="#6E6E73">
            {mode === 'capitalism' ? 'แข่งขันเสรี' : mode === 'mixed' ? 'ค่าแรงขั้นต่ำ/ประกันราคา' : 'ปันส่วนและคุมราคา'}
          </text>

          <path d="M 448 135 L 474 135" stroke={config.color} strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="474,130 484,135 474,140" fill={config.color} />

          <rect x="490" y="92" width="120" height="86" rx="14" fill="#FFFFFF" stroke="#E5E5EA" />
          <text x="504" y="118" fontSize="12" fill="#6E6E73">ตัวอย่างประเทศ</text>
          <text x="504" y="142" fontSize="12" fontWeight="600" fill={config.color}>
            {mode === 'capitalism' ? 'สหรัฐฯ' : mode === 'mixed' ? 'ไทย · ญี่ปุ่น' : 'เวียดนาม · ลาว'}
          </text>
          <text x="504" y="162" fontSize="11" fill="#6E6E73">
            {mode === 'capitalism' ? 'ยุโรปตะวันตก' : mode === 'mixed' ? 'สิงคโปร์' : 'เกาหลีเหนือ'}
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-[#F5F5F7] p-3.5">
          <p className="text-xs font-medium text-[#059669]">จุดเด่นสำคัญ</p>
          <p className="mt-1 text-sm text-[#1D1D1F]">{config.pros}</p>
        </div>
        <div className="rounded-xl bg-[#F5F5F7] p-3.5">
          <p className="text-xs font-medium text-[#D97706]">ข้อพึงระวัง</p>
          <p className="mt-1 text-sm text-[#1D1D1F]">{config.risk}</p>
        </div>
      </div>
    </div>
  );
}

function AsiaInterdependenceModel() {
  const [scenario, setScenario] = useState<'supply-chain' | 'china-boom' | 'us-crisis' | 'oil-shock'>('supply-chain');

  const scenarios = {
    'supply-chain': {
      tab: 'ห่วงโซ่รถยนต์เอเชีย',
      headline: 'การพึ่งพาในอุตสาหกรรมเดียวกัน ลดต้นทุนรวมทั้งภูมิภาค',
      detail:
        'ชิ้นส่วนรถยนต์ถูกผลิตแยกตามความถนัดในไทย จีน และไต้หวัน จากนั้นส่งไปประกอบเป็นคันที่ไทยหรืออินโดนีเซีย ก่อนส่งออกไปจำหน่ายในสหรัฐอเมริกาและยุโรป',
      nodes: [
        { title: 'ไทย · จีน · ไต้หวัน', sub: 'ผลิตชิ้นส่วนและวัตถุดิบ' },
        { title: 'ไทย · อินโดนีเซีย', sub: 'ประกอบเป็นรถยนต์สำเร็จรูป' },
        { title: 'สหรัฐอเมริกา · ยุโรป', sub: 'ตลาดผู้บริโภคปลายทาง' },
      ],
      badge: 'ผลลัพธ์: ลดต้นทุนรวมและเพิ่มการค้าภายในเอเชีย',
      positive: true,
    },
    'china-boom': {
      tab: 'เศรษฐกิจจีนเติบโตดี',
      headline: 'กำลังซื้อในจีนเพิ่มขึ้น หนุนประเทศผู้ส่งออกในเอเชียโตตาม',
      detail:
        'เมื่อเศรษฐกิจจีนขยายตัว ประชาชนจีนมีความต้องการสินค้านำเข้าสูงขึ้น ส่งผลให้ไทยและประเทศผู้ส่งออกสินค้าไปจีนมีรายได้และการเติบโตทางเศรษฐกิจตามไปด้วย',
      nodes: [
        { title: 'จีนเศรษฐกิจขยายตัว', sub: 'ประชาชนมีกำลังซื้อสูง' },
        { title: 'ความต้องการนำเข้าเพิ่ม', sub: 'สั่งซื้อสินค้าจากเพื่อนบ้าน' },
        { title: 'ไทยและเอเชียเติบโต', sub: 'รายได้จากการส่งออกเพิ่มขึ้น' },
      ],
      badge: 'ผลลัพธ์: เศรษฐกิจคู่ค้าเติบโตสอดคล้องกัน',
      positive: true,
    },
    'us-crisis': {
      tab: 'วิกฤตเศรษฐกิจสหรัฐฯ',
      headline: 'กำลังซื้อตลาดหลักหดตัว กระทบการผลิตและการจ้างงานในเอเชีย',
      detail:
        'เมื่อตลาดใหญ่อย่างสหรัฐอเมริกาเกิดภาวะวิกฤต กำลังซื้อหดตัว ทำให้จีน อินเดีย และไทยส่งออกสินค้าได้ลดลง ส่งผลกระทบต่อเนื่องถึงการจ้างงานภายในประเทศ',
      nodes: [
        { title: 'สหรัฐฯ ประสบวิกฤต', sub: 'กำลังซื้อผู้บริโภคลดลง' },
        { title: 'ยอดสั่งซื้อจากเอเชียลด', sub: 'จีน อินเดีย ไทยส่งออกได้น้อยลง' },
        { title: 'กระทบการจ้างงาน', sub: 'โรงงานลดกำลังการผลิต' },
      ],
      badge: 'ผลลัพธ์: การพึ่งพาทำให้ได้รับผลกระทบเป็นลูกโซ่',
      positive: false,
    },
    'oil-shock': {
      tab: 'ราคาน้ำมันโลกสูงขึ้น',
      headline: 'ต้นทุนเชื้อเพลิงและค่าขนส่งพุ่ง ดันราคาสินค้าทั่วเอเชียสูงขึ้น',
      detail:
        'เมื่อประเทศผู้ผลิตน้ำมันมีต้นทุนสูงขึ้นและปรับราคาน้ำมันในตลาดโลก ผู้ประกอบการที่ต้องใช้น้ำมันเป็นเชื้อเพลิงในการผลิตและขนส่งจึงต้องปรับราคาสินค้าตาม',
      nodes: [
        { title: 'ผู้ผลิตน้ำมันขึ้นราคา', sub: 'ราคาน้ำมันตลาดโลกปรับสูง' },
        { title: 'ต้นทุนผลิต-ขนส่งเพิ่ม', sub: 'โรงงานและโลจิสติกส์แบกภาระ' },
        { title: 'ราคาสินค้าอุปโภคสูงขึ้น', sub: 'ผู้บริโภคมีค่าครองชีพเพิ่มขึ้น' },
      ],
      badge: 'ผลลัพธ์: ราคาสินค้าเชื่อมโยงกับต้นทุนพลังงานโลก',
      positive: false,
    },
  }[scenario];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(['supply-chain', 'china-boom', 'us-crisis', 'oil-shock'] as const).map((key) => {
          const labels = {
            'supply-chain': 'ห่วงโซ่รถยนต์เอเชีย',
            'china-boom': 'จีนเศรษฐกิจโต',
            'us-crisis': 'วิกฤตสหรัฐฯ',
            'oil-shock': 'น้ำมันโลกแพง',
          };
          const active = scenario === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                void playTapSound();
                setScenario(key);
              }}
              className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#0071E3] text-white'
                  : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#E8E8ED]'
              }`}
            >
              {labels[key]}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-black/6 bg-[#FAFAFC] p-4 sm:p-5">
        <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-5">
          {scenarios.nodes.map((node, index) => (
            <div key={node.title} className="contents">
              <div className="rounded-xl border border-black/8 bg-white p-3.5 shadow-xs">
                <p className="text-xs font-medium text-[#0071E3] tabular-nums">ขั้นที่ {index + 1}</p>
                <p className="mt-1 text-sm font-semibold text-[#1D1D1F]">{node.title}</p>
                <p className="mt-0.5 text-xs text-[#6E6E73]">{node.sub}</p>
              </div>
              {index < 2 && (
                <div className="flex justify-center text-[#0071E3]">
                  <ArrowRight className="h-5 w-5 rotate-90 md:rotate-0" />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-xl bg-white p-4 border border-black/6">
          <div className="flex items-center gap-2">
            {scenarios.positive ? (
              <TrendingUp className="h-4 w-4 text-[#059669] shrink-0" />
            ) : (
              <TrendingDown className="h-4 w-4 text-[#D97706] shrink-0" />
            )}
            <p className="text-sm font-semibold text-[#1D1D1F]">{scenarios.headline}</p>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[#48484A]">{scenarios.detail}</p>
          <p className={`mt-2 text-xs font-medium ${scenarios.positive ? 'text-[#059669]' : 'text-[#D97706]'}`}>
            {scenarios.badge}
          </p>
        </div>
      </div>
    </div>
  );
}

function ResourceBalanceModel() {
  const [profile, setProfile] = useState<'agri' | 'opec' | 'tech'>('agri');

  const data = {
    agri: {
      title: 'ประเทศที่มีที่ดินอุดมสมบูรณ์และแหล่งน้ำดี',
      example: 'ตัวอย่าง: ไทย (สินค้าอาหารและเกษตร)',
      strength: 'ทรัพยากรธรรมชาติเพื่อการเพาะปลูกหลากหลาย ต้นทุนต่ำ',
      exports: ['ข้าวและธัญพืช', 'ผัก ผลไม้ และอาหารแปรรูป'],
      imports: ['น้ำมันปิโตรเลียม', 'เครื่องจักรอุตสาหกรรมขั้นสูง'],
      power: 'มีเสถียรภาพทางอาหารสูง แต่ต้องระวังผลกระทบจากการพึ่งพาน้ำมันและเครื่องจักรนำเข้า',
    },
    opec: {
      title: 'ประเทศผู้ส่งออกน้ำมันปิโตรเลียม (OPEC)',
      example: 'ตัวอย่าง: ซาอุดีอาระเบีย, อิหร่าน, คูเวต',
      strength: 'มีแหล่งสำรองน้ำมันปิโตรเลียมขนาดใหญ่ในเอเชียตะวันตกเฉียงใต้',
      exports: ['น้ำมันดิบและพลังงานเชื้อเพลิง'],
      imports: ['สินค้าอาหาร', 'สินค้าอุตสาหกรรมและเทคโนโลยี'],
      power: 'มีอำนาจต่อรองสูงในการกำหนดโควตาการผลิตและรักษาเสถียรภาพราคาน้ำมันโลก',
    },
    tech: {
      title: 'ประเทศที่มีทรัพยากรมนุษย์ทักษะสูงและทรัพยากรทุนมาก',
      example: 'ตัวอย่าง: สหรัฐอเมริกา, ญี่ปุ่น, เยอรมนี',
      strength: 'แรงงานความรู้เฉพาะทาง เครื่องจักรทันสมัย โรงงาน และเงินทุนสูง',
      exports: ['เครื่องบิน ยานยนต์ อุปกรณ์แพทย์', 'เครื่องมือวิทยาศาสตร์และเทคโนโลยี'],
      imports: ['วัตถุดิบธรรมชาติและพลังงาน', 'สินค้าเกษตรและเครื่องนุ่งห่ม'],
      power: 'กำหนดราคาสินค้าได้สูง มีผู้ผลิตน้อยราย ไม่ต้องแข่งขันด้านค่าแรงต่ำ',
    },
  }[profile];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {(['agri', 'opec', 'tech'] as const).map((key) => {
          const labels = {
            agri: 'เด่นด้านที่ดิน/เกษตร',
            opec: 'เด่นด้านน้ำมัน (OPEC)',
            tech: 'เด่นด้านคนทักษะสูง/ทุน',
          };
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                void playTapSound();
                setProfile(key);
              }}
              className={`min-h-[40px] rounded-xl px-3 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                profile === key ? 'bg-[#0071E3] text-white' : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#E8E8ED]'
              }`}
            >
              {labels[key]}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-black/6 bg-[#FAFAFC] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h5 className="text-base font-semibold text-[#1D1D1F]">{data.title}</h5>
            <p className="text-xs text-[#6E6E73]">{data.example}</p>
          </div>
          <span className="text-xs font-medium text-[#0071E3]">{data.strength}</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-3.5 border border-black/6">
            <p className="text-xs font-semibold text-[#059669]">สินค้าที่ถนัดและส่งออก</p>
            <ul className="mt-2 space-y-1.5 text-sm text-[#1D1D1F]">
              {data.exports.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <ArrowRight className="h-3.5 w-3.5 text-[#059669] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl bg-white p-3.5 border border-black/6">
            <p className="text-xs font-semibold text-[#D97706]">สินค้าที่จำเป็นต้องนำเข้าทดแทน</p>
            <ul className="mt-2 space-y-1.5 text-sm text-[#1D1D1F]">
              {data.imports.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Globe2 className="h-3.5 w-3.5 text-[#D97706] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="text-sm text-[#48484A] bg-white rounded-xl p-3.5 border border-black/6">
          <strong className="font-semibold text-[#1D1D1F]">อำนาจต่อรองทางเศรษฐกิจ: </strong>
          {data.power}
        </p>
      </div>
    </div>
  );
}

function CompetitionImdModel() {
  const [view, setView] = useState<'asia' | 'world'>('asia');

  const asiaTop = [
    { rank: 4, name: 'สิงคโปร์', score: 97.44 },
    { rank: 6, name: 'ไต้หวัน', score: 93.11 },
    { rank: 7, name: 'ฮ่องกง', score: 92.05 },
    { rank: 10, name: 'สหรัฐอาหรับเอมิเรตส์', score: 90.52 },
    { rank: 12, name: 'กาตาร์', score: 89.72 },
    { rank: 21, name: 'จีน', score: 82.10 },
    { rank: 27, name: 'มาเลเซีย', score: 75.75 },
    { rank: 28, name: 'เกาหลีใต้', score: 75.71 },
    { rank: 30, name: 'ไทย', score: 74.54, highlight: true },
  ];

  const worldTop = [
    { rank: 1, name: 'เดนมาร์ก', score: 100.0 },
    { rank: 2, name: 'ไอร์แลนด์', score: 99.71 },
    { rank: 3, name: 'สวิตเซอร์แลนด์', score: 99.13 },
    { rank: 4, name: 'สิงคโปร์', score: 97.44 },
    { rank: 5, name: 'เนเธอร์แลนด์', score: 95.58 },
    { rank: 30, name: 'ไทย (เพิ่มขึ้น 3 อันดับ)', score: 74.54, highlight: true },
  ];

  const rows = view === 'asia' ? asiaTop : worldTop;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5 rounded-xl bg-[#F5F5F7] p-1">
          <button
            type="button"
            onClick={() => {
              void playTapSound();
              setView('asia');
            }}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              view === 'asia' ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
            }`}
          >
            ทวีปเอเชีย และ ไทย
          </button>
          <button
            type="button"
            onClick={() => {
              void playTapSound();
              setView('world');
            }}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              view === 'world' ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
            }`}
          >
            5 อันดับแรกของโลก vs ไทย
          </button>
        </div>
        <span className="text-xs text-[#6E6E73] tabular-nums">ที่มา: IMD World Competitiveness 2566 (64 เขตเศรษฐกิจ)</span>
      </div>

      <div className="space-y-2.5 rounded-xl border border-black/6 bg-[#FAFAFC] p-4">
        {rows.map((item) => (
          <div
            key={item.name}
            className={`rounded-lg p-2.5 ${item.highlight ? 'bg-[#0071E3]/10 ring-1 ring-[#0071E3]/30' : 'bg-white'}`}
          >
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <div className="flex items-center gap-2.5">
                <span className="w-12 font-mono text-xs font-semibold text-[#6E6E73] tabular-nums">
                  อันดับ {item.rank}
                </span>
                <span className={`font-medium ${item.highlight ? 'text-[#0071E3] font-semibold' : 'text-[#1D1D1F]'}`}>
                  {item.name}
                </span>
              </div>
              <span className="font-mono text-xs font-semibold text-[#1D1D1F] tabular-nums">
                {item.score.toFixed(2)}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E5E5EA]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  item.highlight ? 'bg-[#0071E3]' : 'bg-[#34C759]'
                }`}
                style={{ width: `${item.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TradeImpactModel() {
  const [competitionLevel, setCompetitionLevel] = useState(75);
  const [techLevel, setTechLevel] = useState(70);

  const qualityScore = Math.min(100, Math.round(competitionLevel * 0.55 + techLevel * 0.45));
  const productionVolume = Math.min(100, Math.round(techLevel * 0.65 + competitionLevel * 0.35));
  const priceCompetitiveness = Math.min(100, Math.round(competitionLevel * 0.6 + techLevel * 0.4));

  const survivalStatus =
    qualityScore >= 70 && techLevel >= 60
      ? { label: 'เติบโตและส่งออกได้มาตรฐานสากล', color: 'text-[#059669]', icon: ShieldCheck }
      : qualityScore >= 45
        ? { label: 'แข่งขันได้ปานกลาง ต้องเร่งปรับปรุงกระบวนการ', color: 'text-[#D97706]', icon: Sliders }
        : { label: 'เสี่ยงสูญเสียลูกค้าและอาจต้องเลิกกิจการ', color: 'text-[#DC2626]', icon: Factory };

  const StatusIcon = survivalStatus.icon;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-xl bg-[#F5F5F7] p-4">
        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-[#1D1D1F]">
            <span>ความเข้มข้นการแข่งขันทางการค้า</span>
            <span className="font-mono tabular-nums text-[#0071E3]">{competitionLevel}%</span>
          </div>
          <input
            type="range"
            min={20}
            max={100}
            value={competitionLevel}
            onChange={(e) => setCompetitionLevel(Number(e.target.value))}
            className="w-full accent-[#0071E3] cursor-pointer"
          />
        </label>

        <label className="block space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-[#1D1D1F]">
            <span>การใช้เทคโนโลยีและเครื่องจักรทันสมัย</span>
            <span className="font-mono tabular-nums text-[#0071E3]">{techLevel}%</span>
          </div>
          <input
            type="range"
            min={20}
            max={100}
            value={techLevel}
            onChange={(e) => setTechLevel(Number(e.target.value))}
            className="w-full accent-[#0071E3] cursor-pointer"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-black/6 bg-[#FAFAFC] p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-[#6E6E73]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0071E3]" />
            <span>คุณภาพและมาตรฐาน</span>
          </div>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#1D1D1F] tabular-nums">{qualityScore}%</p>
          <p className="mt-0.5 text-xs text-[#6E6E73]">
            {qualityScore >= 70 ? 'ผ่านเกณฑ์มาตรฐานสากล' : 'ต้องยกระดับมาตรฐานเพิ่ม'}
          </p>
        </div>

        <div className="rounded-xl border border-black/6 bg-[#FAFAFC] p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-[#6E6E73]">
            <Cpu className="h-3.5 w-3.5 text-[#059669]" />
            <span>ปริมาณการผลิต</span>
          </div>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#1D1D1F] tabular-nums">{productionVolume}%</p>
          <p className="mt-0.5 text-xs text-[#6E6E73]">
            {productionVolume >= 65 ? 'ผลิตจำนวนมากและจ้างงานเพิ่ม' : 'กำลังการผลิตยังจำกัด'}
          </p>
        </div>

        <div className="rounded-xl border border-black/6 bg-[#FAFAFC] p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-[#6E6E73]">
            <BarChart3 className="h-3.5 w-3.5 text-[#6366F1]" />
            <span>ความคุ้มค่าของราคา</span>
          </div>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#1D1D1F] tabular-nums">{priceCompetitiveness}%</p>
          <p className="mt-0.5 text-xs text-[#6E6E73]">
            {priceCompetitiveness >= 65 ? 'ราคาย่อมเยาแข่งขันได้' : 'ต้นทุนต่อหน่วยยังสูง'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-black/6 bg-[#FAFAFC] p-3.5">
        <Building2 className="h-5 w-5 text-[#6E6E73] shrink-0" />
        <div className="flex-1">
          <p className="text-xs text-[#6E6E73]">สถานะความอยู่รอดของธุรกิจ</p>
          <p className={`mt-0.5 flex items-center gap-1.5 text-sm font-semibold ${survivalStatus.color}`}>
            <StatusIcon className="h-4 w-4 shrink-0" />
            <span>{survivalStatus.label}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
