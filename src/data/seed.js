// Conteúdo inicial usado no modo demonstração (sem Supabase).
// Mantém o mesmo conteúdo do supabase/schema.sql.

export const PERFIL_INICIAL = {
  id: 1,
  nome: 'Yasmin Alves do Rego Silva',
  apelido: '',
  serie: '3º ano',
  turma: 'D',
  curso: 'Técnico em Informática',
  itinerario: 'Itinerário Integrado SESI/SENAI',
  ano_letivo: '2026',
  escola: 'SESI/SENAI Alagoas',
  apresentacao: '',
  foto_url: '',
  email: '',
  github_url: '',
  linkedin_url: '',
}

export const SECOES_INICIAIS = [
  {
    id: 'quem-sou-eu',
    ordem: 1,
    titulo: 'Quem Sou Eu',
    periodicidade: 'Anual',
    descricao: 'Quem eu sou, em que turma estou e o que espero deste ano.',
  },
  {
    id: 'fundamentos-teoricos',
    ordem: 2,
    titulo: 'Fundamentos Teóricos',
    periodicidade: 'Bimestral',
    descricao: 'As teorias, conceitos e métodos que estudei em cada bimestre.',
  },
  {
    id: 'participacao-nas-aulas',
    ordem: 3,
    titulo: 'Participação nas Aulas',
    periodicidade: 'Bimestral',
    descricao: 'O que aconteceu em sala: discussões, atividades e como eu participei.',
  },
  {
    id: 'projetos-e-trabalhos',
    oculta: true,
    ordem: 4,
    titulo: 'Projetos e Trabalhos',
    periodicidade: 'Bimestral',
    descricao: 'Projetos, códigos, relatórios e as fotos e vídeos de cada entrega.',
  },
  {
    id: 'reflexao-critica',
    oculta: true,
    ordem: 5,
    titulo: 'Reflexão Crítica',
    periodicidade: 'Anual',
    descricao: 'O que aprendi no ano, onde uso isso e no que ainda preciso melhorar.',
  },
  {
    id: 'conexoes-interdisciplinares',
    oculta: true,
    ordem: 6,
    titulo: 'Conexões Interdisciplinares',
    periodicidade: 'Anual',
    descricao: 'Como os conteúdos do SESI e do SENAI se cruzam.',
  },
  {
    id: 'aprendizados-para-a-vida',
    ordem: 7,
    titulo: 'Aprendizados para a Vida',
    periodicidade: 'Anual',
    descricao: 'Como a escola mudou meu jeito de pensar e de lidar com as pessoas.',
  },
]

const S = (secao_id, ordem, titulo, dica) => ({
  id: `${secao_id}-${ordem}`,
  secao_id,
  ordem,
  titulo,
  dica,
})

export const SUBTITULOS_INICIAIS = [
  S('quem-sou-eu', 1, 'Reflexão pessoal',
    'O que você espera deste ano e quais objetivos quer alcançar, na escola e fora dela.'),

  S('fundamentos-teoricos', 1, 'Resumo teórico',
    'Resuma as principais teorias, conceitos e metodologias que você estudou no bimestre.'),

  S('participacao-nas-aulas', 1, 'Registro de atividades',
    'Quais temas foram discutidos em sala? Cite uma atividade, discussão ou exemplo do professor ou de colegas que ajudou você a aprender.'),
  S('participacao-nas-aulas', 2, 'Reflexão prática',
    'Escolha um conceito que aprendeu e explique como ele aparece no seu dia a dia.'),
  S('participacao-nas-aulas', 3, 'Autoavaliação',
    'Como foi seu engajamento nas aulas? O que mais chamou sua atenção?'),

  S('projetos-e-trabalhos', 1, 'Projetos desenvolvidos',
    'Descreva as atividades práticas, trabalhos e pesquisas: objetivo, o que você fez e o resultado.'),
  S('projetos-e-trabalhos', 2, 'Códigos produzidos',
    'Cole trechos de código importantes e o link do repositório no GitHub.'),
  S('projetos-e-trabalhos', 3, 'Registros fotográficos e vídeos',
    'Fotos, prints e vídeos que mostram o trabalho sendo feito ou funcionando.'),
  S('projetos-e-trabalhos', 4, 'Relatórios técnicos',
    'Documentação, especificações de API, modelagem de dados e outros relatórios.'),

  S('reflexao-critica', 1, 'Aprendizado acadêmico',
    'O que você aprendeu com as experiências acadêmicas deste ano?'),
  S('reflexao-critica', 2, 'Aplicação prática',
    'Como esse conhecimento pode ser usado na vida real?'),
  S('reflexao-critica', 3, 'Melhorias necessárias',
    'Em quais pontos você ainda precisa melhorar?'),
  S('reflexao-critica', 4, 'Momentos desafiadores',
    'Lembre de momentos difíceis na escola e de como eles fortaleceram sua paciência, sua resiliência e seu jeito de resolver problemas.'),

  S('conexoes-interdisciplinares', 1, 'Relações entre disciplinas',
    'Como os conteúdos vistos em sala se relacionam com outras disciplinas ou áreas do conhecimento?'),

  S('aprendizados-para-a-vida', 1, 'Reflexão sobre experiências',
    'Como as experiências vividas na escola vão contribuir para sua vida em sociedade?'),
  S('aprendizados-para-a-vida', 2, 'Aplicação dos conhecimentos',
    'Como a escola influenciou seu jeito de pensar e agir? Como os desafios superados preparam você para as próximas etapas?'),
  S('aprendizados-para-a-vida', 3, 'Competências desenvolvidas',
    'Que habilidades técnicas e pessoais você desenvolveu e que vão servir no seu futuro profissional?'),
]

// Sugestões para o campo "Disciplina / UC" (a aluna pode digitar outra)
export const DISCIPLINAS_SUGERIDAS = [
  'Projeto de Back-end',
  'Desenvolvimento de APIs',
  'Testes de Front-end',
  'Codificação para Front-end',
  'Banco de Dados',
  'Codificação para Back-end',
  'Língua Portuguesa',
  'Matemática',
  'Física',
  'Química',
  'Biologia',
  'História',
  'Geografia',
  'Sociologia',
  'Filosofia',
  'Inglês',
  'Artes',
  'Educação Física',
  'Projeto de Vida',
]
