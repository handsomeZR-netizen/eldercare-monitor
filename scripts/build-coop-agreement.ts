/**
 * 合作开发协议空白模板（Word .docx）生成器。
 * 输出：docs/co-development-agreement.docx
 *
 * 内容依据《计算机软件保护条例》第十条与中国版权保护中心常见模板组织。
 * 字段使用空白下划线，使用方在 Word 中直接填写即可。
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  AlignmentType,
  Document,
  HeightRule,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  Footer,
  Header,
} from 'docx';
import { PARTIES, ROOT, SOFTWARE_NAME, SOFTWARE_VERSION } from './source-config';

/* ---------- 文本工具 ---------- */
const FONT = 'SimSun';
const FONT_SANS = 'SimHei';
const PLACEHOLDER_RED = 'C00000';

function run(text: string, opts?: { bold?: boolean; size?: number; sansSerif?: boolean; red?: boolean }) {
  return new TextRun({
    text,
    bold: opts?.bold,
    color: opts?.red ? PLACEHOLDER_RED : undefined,
    font: { name: opts?.sansSerif ? FONT_SANS : FONT, eastAsia: opts?.sansSerif ? FONT_SANS : FONT },
    size: opts?.size ?? 24,
  });
}

function runsWithRedPlaceholders(text: string, opts?: { bold?: boolean; size?: number; sansSerif?: boolean }) {
  const parts = text.split(/(（\s*）|_+%?)/g).filter((part) => part.length > 0);
  return parts.map((part) => run(part, { ...opts, red: /^（\s*）$|^_+%?$/.test(part) }));
}

function P(text: string, opts?: { bold?: boolean; align?: 'left' | 'center'; indent?: boolean; size?: number; sansSerif?: boolean }) {
  return new Paragraph({
    children: runsWithRedPlaceholders(text, opts),
    alignment:
      opts?.align === 'center' ? AlignmentType.CENTER : AlignmentType.JUSTIFIED,
    spacing: { line: 360, before: 60, after: 60 }, // 1.5 行距
    indent: opts?.indent ? { firstLine: 480 } : undefined,
  });
}

function H1(text: string) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 480, after: 240 },
    children: [run(text, { bold: true, size: 36, sansSerif: true })],
  });
}

function H2(text: string) {
  return new Paragraph({
    spacing: { before: 240, after: 120 },
    children: [run(text, { bold: true, size: 26, sansSerif: true })],
  });
}

function blankLine() {
  return new Paragraph({ children: [new TextRun({ text: '' })] });
}

/* ---------- 签名栏表格 ---------- */
function signatureTable(): Table {
  function cellFor(title: string, name: string) {
    return new TableCell({
      width: { size: 50, type: WidthType.PERCENTAGE },
      children: [
        new Paragraph({ children: [run(title, { bold: true })] }),
        new Paragraph({ children: [run(`名称/姓名：${name}`)] }),
        new Paragraph({ children: runsWithRedPlaceholders('身份证号/统一社会信用代码：____________________________') }),
        new Paragraph({ children: runsWithRedPlaceholders('通讯地址：____________________________') }),
        blankLine(),
        new Paragraph({ children: runsWithRedPlaceholders('签字/盖章：________________') }),
        blankLine(),
        new Paragraph({ children: runsWithRedPlaceholders('日期：________________') }),
      ],
    });
  }
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        height: { value: 2400, rule: HeightRule.ATLEAST },
        children: [cellFor('合作方一', PARTIES[0]), cellFor('合作方二', PARTIES[1])],
      }),
      new TableRow({
        height: { value: 2400, rule: HeightRule.ATLEAST },
        children: [cellFor('合作方三', PARTIES[2]), cellFor('合作方四', PARTIES[3])],
      }),
    ],
  });
}

function buildDoc(): Document {
  const softwareFullName = `${SOFTWARE_NAME} ${SOFTWARE_VERSION}`;
  const children = [
    H1('计算机软件合作开发协议'),

    P(`本协议由以下合作方在平等、自愿、协商一致的基础上签署，旨在明确各方在合作开发"${softwareFullName}"过程中的权利、义务、软件著作权归属及登记配合事项。未填写的空白项应在签署前补全；未使用的合作方栏位可划线删除。`, { indent: true }),

    H2('一、软件基本信息'),
    P(`软件全称及版本号：${softwareFullName}。`, { indent: true }),
    P('开发完成日期：________年____月____日。', { indent: true }),
    P('协议签署日期：________年____月____日。协议签署日期应早于开发完成日期；各方填写申请表、源程序材料和说明书时，应保持软件名称、版本号、著作权人和开发完成日期一致。', { indent: true }),
    P('登记申请经办人：____________________________，身份证号：____________________________，联系电话：____________________________。', { indent: true }),

    H2('二、协议各方'),
    P(`合作方一：${PARTIES[0]}，身份证号/统一社会信用代码：____________________________。`, { indent: true }),
    P(`合作方二：${PARTIES[1]}，身份证号/统一社会信用代码：____________________________。`, { indent: true }),
    P(`合作方三：${PARTIES[2]}，身份证号/统一社会信用代码：____________________________。`, { indent: true }),
    P(`合作方四：${PARTIES[3]}，身份证号/统一社会信用代码：____________________________。`, { indent: true }),
    P('上述各方以下统称"协议各方"或"开发团队"。自然人合作方应填写身份证号；法人或非法人组织合作方应填写统一社会信用代码，并在签署栏加盖公章。', { indent: true }),

    H2('三、项目内容'),
    P(`协议各方决定共同开发"${softwareFullName}"（以下简称"本软件"）。本软件面向养老院走廊与房间等场景，提供实时定位、徘徊与滞留智能告警、轨迹回放、热力分析等功能，用于辅助护理人员对入住老人进行持续安全监护。协议各方约定共同投入研发资源，按本协议约定推进开发、测试、文档整理和软件著作权登记相关工作。`, { indent: true }),

    H2('四、著作权归属'),
    P('协议各方一致同意，本软件的著作权归属按以下方式确定（勾选或填写一种）：', { indent: true }),
    P('（  ）共同共有：协议各方共同享有本软件著作权，不区分份额。', { indent: true }),
    P('（  ）按份共有：合作方一 ____%；合作方二 ____%；合作方三 ____%；合作方四 ____%。上述比例合计应为 100%。', { indent: true }),
    P('（  ）归属单方：本软件著作权归合作方____________________________所有，其他合作方确认不再主张本软件著作权。', { indent: true }),
    P('前述著作权包括但不限于发表权、署名权、修改权、保护作品完整权、复制权、发行权、出租权、信息网络传播权、翻译权及其他著作权人依法享有的权利。', { indent: true }),
    P('本软件申请计算机软件著作权登记时，申请人/著作权人信息、署名顺序、权利取得方式、开发完成日期等事项，应与本协议及登记申请表保持一致。如以共同著作权人名义登记，署名顺序按本协议第二条合作方列示顺序填写。', { indent: true }),

    H2('五、各方分工'),
    P('合作方一主要承担：____________________________________________________________。', { indent: true }),
    P('合作方二主要承担：____________________________________________________________。', { indent: true }),
    P('合作方三（如有）主要承担：____________________________________________________________。', { indent: true }),
    P('合作方四（如有）主要承担：____________________________________________________________。', { indent: true }),
    P('具体分工可由协议各方根据项目进度进行补充或调整，但不应改变本协议关于著作权归属、署名顺序和登记配合义务的约定。', { indent: true }),

    H2('六、登记办理与材料配合'),
    P('协议各方同意由登记申请经办人代表协议各方办理本软件计算机软件著作权登记相关事项，包括整理申请表、源程序鉴别材料、说明书、权属证明文件及补正材料。其他合作方应按登记机构要求及时提供身份证明、签字、盖章、实名认证、授权确认或其他必要材料。', { indent: true }),

    H2('七、财产权使用与许可'),
    P('在本软件取得著作权登记证书前，任何合作方对外公开、宣传、商业化或授权许可本软件的全部或部分内容，应事先取得其他权利人的书面同意。', { indent: true }),
    P('本软件用于商业目的、对外授权、转让或收益分配时，按照以下约定执行：____________________________________________________________。未作明确约定的，由协议各方另行协商并签署书面补充协议。', { indent: true }),

    H2('八、保密义务'),
    P('协议各方对在合作开发过程中接触到的对方非公开信息（包括但不限于技术方案、源代码、未发布的版本、商务方案、客户数据等）负有保密义务。保密义务的存续期不因本协议的终止而失效，原则上自本协议签署之日起持续 3 年。任何一方未经其他方书面同意，不得将上述信息向第三方披露或用于本协议约定目的之外的事项。', { indent: true }),

    H2('九、违约责任'),
    P('协议各方应当严格依照本协议履行各自义务。如一方违反本协议的约定，应当向守约方承担相应的违约责任，包括但不限于停止侵害、消除影响、赔礼道歉以及赔偿损失。如违约行为导致本软件的著作权登记申请被驳回、撤销或登记证书被注销，违约方还应当赔偿其他方因此产生的全部直接损失。', { indent: true }),

    H2('十、争议解决'),
    P('本协议的签订、履行、解释及争议解决均适用中华人民共和国法律。因本协议引起或与本协议有关的任何争议，协议各方应当首先通过友好协商解决；协商不成的，任何一方均有权向____________________________所在地有管辖权的人民法院提起诉讼。', { indent: true }),

    H2('十一、协议生效与签署'),
    P('本协议自协议各方签字或盖章之日起生效。本协议一式____份，协议各方各执____份，每份具有同等法律效力。本协议未尽事宜，由协议各方另行协商签订补充协议；补充协议与本协议具有同等效力。', { indent: true }),
    P('本协议签署日期：________年____月____日。', { indent: true }),

    blankLine(),
    blankLine(),
    H2('十二、签署栏'),
    signatureTable(),
  ];

  return new Document({
    creator: '智慧养老安全监护系统开发团队',
    title: '计算机软件合作开发协议（智慧养老安全监护系统 V1.0）',
    description: '合作开发协议，用于软著申报附件',
    styles: {
      default: {
        document: {
          run: { font: { name: FONT, eastAsia: FONT }, size: 24 },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: '智慧养老安全监护系统 V1.0 · 合作开发协议',
                    font: { name: FONT, eastAsia: FONT },
                    size: 18,
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    children: ['第 ', PageNumber.CURRENT, ' / ', PageNumber.TOTAL_PAGES, ' 页'],
                    font: { name: FONT, eastAsia: FONT },
                    size: 18,
                  }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });
}

async function main() {
  const doc = buildDoc();
  const buffer = await Packer.toBuffer(doc);
  const outDir = path.join(ROOT, 'docs');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'co-development-agreement.docx');
  fs.writeFileSync(outPath, buffer);
  console.log(`[build-coop-agreement] 写入 ${outPath} (${(buffer.length / 1024).toFixed(1)} KB)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
