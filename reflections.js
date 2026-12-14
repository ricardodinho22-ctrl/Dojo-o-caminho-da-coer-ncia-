// 366 reflexões originais do DOJO — seis convites práticos para cada um dos 61 princípios.
const principles = [
  "A coerência começa quando suas escolhas confirmam aquilo que você diz valorizar.",
  "Disciplina não é ausência de dificuldade; é decidir o que fazer diante dela.",
  "Um passo pequeno, repetido com intenção, pode mudar o rumo de uma vida.",
  "Você não precisa resolver tudo hoje; precisa cuidar honestamente do que está ao seu alcance.",
  "Coragem também é agir sem ter certeza de que o resultado será perfeito.",
  "Respeitar seus limites é diferente de usar os limites como desculpa para nunca avançar.",
  "Uma promessa cumprida em silêncio fortalece mais do que uma intenção anunciada.",
  "Errar faz parte do caminho; esconder o erro impede que ele ensine.",
  "Seu passado explica parte da sua história, mas não precisa decidir sua próxima atitude.",
  "Constância é voltar ao compromisso depois de uma interrupção.",
  "Não confunda pressa com progresso; cada etapa merece atenção.",
  "A responsabilidade começa quando você reconhece a parte que lhe cabe.",
  "Ouvir com atenção é uma forma concreta de respeito.",
  "Descansar com consciência protege a continuidade do esforço.",
  "Comparar sua jornada com a de outra pessoa rouba atenção do seu próprio caminho.",
  "Uma dificuldade pode revelar uma habilidade que ainda precisa ser desenvolvida.",
  "Ser forte não exige ignorar o que sente; exige escolher como responder ao que sente.",
  "Aprender exige humildade para admitir o que ainda não sabe.",
  "Seu caráter aparece também nas decisões que ninguém está observando.",
  "Uma rotina útil deve servir à vida, não transformar a vida em uma prisão.",
  "Antes de abandonar uma meta, revise o próximo passo e o motivo de continuar.",
  "Falar a verdade com respeito exige mais coragem do que agradar a qualquer custo.",
  "Pequenos cuidados diários evitam que problemas simples cresçam em silêncio.",
  "Você pode recomeçar sem fingir que nada aconteceu.",
  "Uma meta distante fica mais possível quando recebe uma ação para hoje.",
  "Proteger o tempo é escolher com cuidado aquilo que merece sua atenção.",
  "Não é necessário vencer uma discussão para agir com dignidade.",
  "Reconhecer o esforço de alguém fortalece relações que valem a pena.",
  "Uma decisão coerente considera consequências, não apenas vontades imediatas.",
  "A paciência permite construir sem exigir resultados antes do tempo.",
  "Quando a motivação diminuir, simplifique a tarefa em vez de abandonar o propósito.",
  "Ser confiável é fazer o possível para que sua palavra tenha valor.",
  "Uma pausa consciente pode impedir uma resposta impulsiva.",
  "Você cresce quando transforma crítica útil em aprendizado, não em ressentimento.",
  "A disciplina mais sustentável nasce de compromissos realistas.",
  "Não espere sentir confiança para começar a praticar aquilo que a desenvolve.",
  "Admitir que precisa de ajuda também é uma atitude de responsabilidade.",
  "Uma vida coerente não é perfeita; é revisada e corrigida continuamente.",
  "Escolher o essencial significa aceitar que nem tudo caberá no mesmo dia.",
  "Seu progresso merece ser reconhecido mesmo quando ainda há muito a aprender.",
  "Tratar alguém com respeito não depende de concordar com essa pessoa.",
  "A atenção dedicada ao presente torna a próxima escolha mais consciente.",
  "Uma falha não apaga as atitudes corretas que você já construiu.",
  "Ter propósito é dar direção às escolhas comuns, não apenas aos grandes momentos.",
  "Não transforme um dia difícil em uma sentença sobre quem você é.",
  "Fazer o necessário antes do confortável fortalece sua autonomia.",
  "A honestidade consigo mesmo é o começo de qualquer mudança duradoura.",
  "Uma relação saudável também precisa de presença, escuta e cuidado cotidiano.",
  "Você não controla todos os acontecimentos, mas pode trabalhar sua resposta a eles.",
  "Aprender devagar ainda é aprender; desistir por vergonha interrompe o processo.",
  "A firmeza pode existir sem agressividade e a gentileza sem submissão.",
  "Uma prioridade verdadeira aparece na maneira como você distribui seu tempo.",
  "Não use a perfeição como condição para reconhecer um bom esforço.",
  "A disciplina de hoje deve tornar o amanhã mais possível, não mais pesado.",
  "Corrigir a rota é sinal de atenção, não de fracasso.",
  "Uma atitude íntegra continua valiosa mesmo quando ninguém a recompensa.",
  "Seu corpo e sua mente precisam de cuidado para sustentar seus compromissos.",
  "Transforme intenção em uma ação que possa ser realizada e observada.",
  "Respeitar o tempo de outra pessoa também demonstra maturidade.",
  "Você não precisa carregar sozinho aquilo que pode ser conversado e dividido.",
  "O verdadeiro avanço aparece quando o aprendizado modifica suas próximas escolhas."
];
const prompts = [
  "Hoje, escolha uma atitude simples que torne essa ideia visível.",
  "Pergunte-se: qual decisão concreta pode expressar esse princípio agora?",
  "Leve esta reflexão para uma ação pequena, possível e honesta.",
  "Observe em que momento do seu dia você mais precisa praticar isso.",
  "Antes de dormir, reveja se suas atitudes se aproximaram dessa ideia.",
  "Não tente fazer tudo de uma vez: pratique este princípio no próximo passo."
];
export const dailyQuotes = principles.flatMap((principle, principleIndex) =>
  prompts.map((prompt, promptIndex) => ({
    id: principleIndex * prompts.length + promptIndex + 1,
    theme: ["coerência","disciplina","constância","responsabilidade","coragem","autoconhecimento","relações","aprendizado","propósito","equilíbrio","paciência","recomeço"][principleIndex % 12],
    text: principle + " " + prompt
  }))
);
if (dailyQuotes.length !== 366) throw new Error("A coleção de reflexões do DOJO deve conter 366 itens.");

// Seleção determinística por data local: a mesma data mostra a mesma reflexão
// em qualquer abertura do app; a reflexão avança a cada novo dia.
export function getDailyQuote(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("Informe uma data válida no formato AAAA-MM-DD.");
  }
  const [year, month, day] = date.split("-").map(Number);
  const timestamp = Date.UTC(year, month - 1, day);
  const parsed = new Date(timestamp);
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) {
    throw new Error("Data inválida para selecionar a reflexão.");
  }
  const absoluteDay = Math.floor(timestamp / 86400000);
  const index = ((absoluteDay % dailyQuotes.length) + dailyQuotes.length) % dailyQuotes.length;
  return dailyQuotes[index];
}

