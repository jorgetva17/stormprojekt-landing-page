import React from 'react';
import {
  ShieldCheck,
  Flame,
  HeartHandshake,
  Mic2,
  Music,
  Award,
  Zap,
  Instagram,
  Sparkles,
  Users,
} from 'lucide-react';

interface BandMember {
  name: string;
  nickname?: string;
  role: string;
  milestone: string;
  photo: string;
  bio: string;
  accentBorder: string;
  accentText: string;
  accentBg: string;
}

const BAND_MEMBERS: BandMember[] = [
  {
    name: 'Matheus Storm',
    role: 'Guitarra e Voz',
    milestone: 'Fundador • Desde 2019',
    photo: '/images/banda/matheus-storm.jpg',
    bio: 'Virtuoso, começou em 2019 ao comprar sua primeira guitarra. De prodígio do metal na pandemia a estudante obsessivo de blues, encontrou sua voz ao misturar a técnica do metal com a musicalidade de seus ídolos. Fundou a Storm Projekt como seu refúgio criativo, onde é livre para improvisar, cantar e fazer o que realmente ama.',
    accentBorder: 'hover:border-cyan-400/60',
    accentText: 'text-cyan-300',
    accentBg: 'bg-cyan-500/15 border-cyan-400/30',
  },
  {
    name: 'Igor Costa',
    role: 'Baixo, Guitarra Base e Vocais',
    milestone: 'Carreira desde 2015',
    photo: '/images/banda/igor-costa.jpg',
    bio: 'Iniciou sua carreira musical em 2015 e, desde o final da pandemia, é atração constante nos pubs da cidade como artista solo. A identificação com Matheus Storm foi tão grande que o convite para a banda era questão de tempo. Hoje, divide os vocais principais, o baixo e a guitarra base, sendo peça fundamental na harmonia interna de toda a banda.',
    accentBorder: 'hover:border-blue-400/60',
    accentText: 'text-blue-300',
    accentBg: 'bg-blue-500/15 border-blue-400/30',
  },
  {
    name: 'Felipe Ferreira',
    role: 'Bateria',
    milestone: 'Cofundador • Motor Rítmico',
    photo: '/images/banda/felipe-ferreira.jpg',
    bio: 'Membro cofundador, sua paixão pela música começou na infância: aos 11 anos já explorava violão e bateria. Ingressou em sua primeira banda de cover aos 17 e, mais tarde, integrou a banda autoral "Outspeak". Na Storm Projekt, encontra seu projeto ativo e energético, sendo o motor rítmico implacável que mantém todo mundo no compasso.',
    accentBorder: 'hover:border-purple-400/60',
    accentText: 'text-purple-300',
    accentBg: 'bg-purple-500/15 border-purple-400/30',
  },
  {
    name: 'Carlos Bittencourt',
    nickname: 'Bitten',
    role: 'Gaita',
    milestone: '+45 anos de Blues',
    photo: '/images/banda/carlos-bittencourt.jpg',
    bio: 'Bitten é a conexão com as raízes. Gaitista com bagagem de mais de 45 anos, já tocou com artistas do Rio, Fortaleza e do exterior. Fundador da conceituada Bitten Blues e veterano do Festival de Jazz e Blues de Guaramiranga, juntou-se à Storm em 2025 como convidado e ficou — levando sua pegada blues autêntica e incontestável a cada música.',
    accentBorder: 'hover:border-amber-400/60',
    accentText: 'text-amber-300',
    accentBg: 'bg-amber-500/15 border-amber-400/30',
  },
];

export const About: React.FC = () => {
  return (
    <section id="sobre" className="py-24 relative overflow-hidden">
      {/* Background ambient lights */}
      <div className="absolute top-1/3 left-0 -translate-y-1/2 w-96 h-96 bg-blue-700/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-amber-500/10 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Story & Band Photo Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Visual Showcase Side (Official Band Photo & Stage Aura) */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Outer decorative gradient glow */}
              <div className="absolute -inset-2 bg-gradient-to-r from-storm-cyan via-purple-600 to-amber-400 rounded-3xl blur-xl opacity-40 animate-pulse-glow" />

              {/* Band Photo Card Container */}
              <div className="relative rounded-3xl overflow-hidden glass-panel border border-white/20 p-2 shadow-2xl">
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-storm-900 group">
                  <img
                    src="/images/banda/stormprojekt-banda.jpg"
                    alt="Integrantes da Banda Storm Projekt"
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/images/Logo_Stormprojekt.jpg';
                    }}
                  />

                  {/* Subtle Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-storm-950 via-storm-950/20 to-transparent opacity-90" />

                  {/* Bottom Float Tag inside photo */}
                  <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl glass-panel border border-white/10 backdrop-blur-md">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[11px] uppercase font-accent font-bold tracking-wider text-cyan-400">
                          Fundada em 2024 • Nordeste
                        </span>
                        <h4 className="text-base font-bold text-white font-display">
                          Storm Projekt
                        </h4>
                        <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                          A tempestade que está varrendo os melhores restaurantes, casas de show e eventos do Nordeste.
                        </p>
                      </div>
                      <a
                        href="https://www.instagram.com/stormprojekt"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-lg bg-pink-500/20 hover:bg-pink-500/40 text-pink-300 border border-pink-500/30 transition-colors shrink-0"
                        title="Ver no Instagram"
                      >
                        <Instagram className="w-5 h-5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Badge 1 */}
              <div className="absolute -top-4 -right-4 px-4 py-2.5 rounded-2xl glass-panel border border-amber-400/30 text-amber-300 text-xs font-bold font-accent shadow-xl flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>Eletricidade no Palco</span>
              </div>

              {/* Floating Badge 2 */}
              <div className="absolute -bottom-4 -left-4 px-4 py-2.5 rounded-2xl glass-panel border border-cyan-400/30 text-cyan-300 text-xs font-bold font-accent shadow-xl flex items-center gap-2">
                <Zap className="w-4 h-4 text-cyan-400 fill-cyan-400" />
                <span>Blues • Rock &apos;n&apos; Roll • Jazz</span>
              </div>
            </div>
          </div>

          {/* Text & Story Side */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-accent uppercase tracking-widest">
              <Mic2 className="w-3.5 h-3.5 text-cyan-400" />
              Trajetória &amp; Essência
            </div>

            <h2 className="font-display font-black text-3xl sm:text-5xl tracking-tight leading-tight">
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-amber-300 bg-clip-text text-transparent">
                A Mente Por Trás da Tempestade
              </span>
            </h2>

            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              Fundada em <strong className="text-white">2024</strong>, a{' '}
              <strong className="text-cyan-300">Storm Projekt</strong> nasceu do sonho do guitarrista{' '}
              <strong className="text-white">Matheus Storm</strong> de construir uma história de sucesso.
              A jornada começou no blues e no rock&apos;n&apos;roll, com fortes influências de lendas como{' '}
              <span className="text-amber-300 font-medium">
                Stevie Ray Vaughan, B.B. King, The Beatles e Elvis Presley
              </span>
              , evoluindo para um repertório vibrante que reinventa clássicos atemporais.
            </p>

            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              Mais do que o virtuosismo de seus integrantes, a banda leva ao palco{' '}
              <strong className="text-white">energia contagiante, humor e uma conexão única com o público</strong>.
              As performances combinam solos e vocais marcantes, interações hilárias e harmonias poderosas —
              transformando casas de espetáculos, pubs, restaurantes, casamentos, aniversários e eventos
              corporativos em uma experiência exclusiva.
            </p>

            {/* Core Pillars List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/30 transition-all">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                    <Music className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-white text-base">Repertório Sob Medida</h4>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Personalizamos a trilha sonora de acordo com o público e o cronograma do evento, do coquetel à pista lotada.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-amber-500/30 transition-all">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                    <Award className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-white text-base">Conexão &amp; Carisma</h4>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Solos eletrizantes, vocais poderosos e interações bem-humoradas que prendem a plateia do primeiro ao último acorde.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/30 transition-all">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-white text-base">Pontualidade &amp; Compromisso</h4>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Passagem de som antecipada, equipe técnica organizada e alinhamento minucioso com produtores, casas e cerimonialistas.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-emerald-500/30 transition-all">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-white text-base">Contrato &amp; Segurança</h4>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Tranquilidade jurídica total com contrato detalhado, nota fiscal e suporte contínuo até o apagar das luzes.
                </p>
              </div>
            </div>

            {/* Quick Action */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <a
                href="#orcamento"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-storm-cyan to-blue-600 text-storm-950 font-bold text-sm hover:opacity-90 transition-opacity"
              >
                <span>Conversar com a Produção</span>
              </a>
              <a
                href="https://www.instagram.com/stormprojekt"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-sm font-semibold transition-colors"
              >
                <Instagram className="w-4 h-4 text-pink-400" />
                <span>Acompanhar no Instagram @stormprojekt</span>
              </a>
            </div>
          </div>
        </div>

        {/* Band Members & Trajectories Section */}
        <div className="mt-24 pt-16 border-t border-white/10">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-accent uppercase tracking-widest mb-3">
              <Users className="w-3.5 h-3.5 text-amber-400" />
              Trocando Experiências • Formação Oficial
            </div>
            <h3 className="font-display font-black text-3xl sm:text-5xl text-white tracking-tight mb-4">
              UM RAIO QUE CAIU{' '}
              <span className="bg-gradient-to-r from-storm-cyan via-blue-400 to-amber-300 bg-clip-text text-transparent">
                4X NO MESMO LUGAR
              </span>
            </h3>
            <p className="text-slate-300 text-base sm:text-lg">
              Quatro trajetórias musicais distintas que se encontraram para formar uma tempestade sonora única nos palcos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {BAND_MEMBERS.map((member) => (
              <article
                key={member.name}
                className={`glass-panel glass-panel-hover rounded-3xl overflow-hidden border border-white/10 ${member.accentBorder} flex flex-col`}
              >
                {/* Member Photo */}
                <div className="relative aspect-[4/3] bg-storm-900 overflow-hidden group">
                  <img
                    src={member.photo}
                    alt={`${member.name} — ${member.role}`}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-storm-950 via-storm-950/20 to-transparent" />

                  <span
                    className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-accent font-bold uppercase tracking-wider backdrop-blur-md border ${member.accentBg} ${member.accentText}`}
                  >
                    {member.milestone}
                  </span>
                </div>

                {/* Member Info & Bio */}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="mb-3">
                    <h4 className="font-display font-black text-xl text-white tracking-tight flex items-center gap-1.5">
                      <span>{member.name}</span>
                      {member.nickname && (
                        <span className="text-xs font-accent font-semibold text-amber-300/90">
                          ({member.nickname})
                        </span>
                      )}
                    </h4>
                    <div
                      className={`text-xs font-accent font-bold uppercase tracking-wider mt-1 flex items-center gap-1.5 ${member.accentText}`}
                    >
                      <Sparkles className="w-3 h-3 shrink-0" />
                      <span>{member.role}</span>
                    </div>
                  </div>

                  <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed flex-1">
                    {member.bio}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
