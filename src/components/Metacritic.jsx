function level(score) {
  if (score >= 75) return 'high';
  if (score >= 50) return 'medium';
  return 'low';
}

export default function Metacritic({ score }) {
  if (score === null || score === undefined) {
    return <span className="score">Sin nota</span>;
  }
  return <span className={`score score-${level(score)}`}>Metacritic {score}</span>;
}
