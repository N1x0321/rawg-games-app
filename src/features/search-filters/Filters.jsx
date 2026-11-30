import { useApi } from '../../api/useApi.js';

function Select({ id, label, allLabel, value, options, optionValue, disabled, onChange }) {
  const known = options.some((option) => String(option[optionValue]) === value);

  return (
    <div className="filter">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="field" value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
        <option value="">{allLabel}</option>
        {/* Mantiene la selección de la dirección mientras llega la lista. */}
        {value && !known && <option value={value}>Selección actual</option>}
        {options.map((option) => (
          <option key={option.id} value={option[optionValue]}>
            {option.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function Filters({ genre, platform, onChange }) {
  const genres = useApi('/api/genres');
  const platforms = useApi('/api/platforms');
  const failed = genres.error || platforms.error;

  return (
    <>
      <Select
        id="filtro-genero"
        label="Género"
        allLabel="Todos los géneros"
        value={genre}
        options={genres.data?.results ?? []}
        optionValue="slug"
        disabled={!genres.data && !genre}
        onChange={(value) => onChange({ genre: value })}
      />
      <Select
        id="filtro-plataforma"
        label="Plataforma"
        allLabel="Todas las plataformas"
        value={platform}
        options={platforms.data?.results ?? []}
        optionValue="id"
        disabled={!platforms.data && !platform}
        onChange={(value) => onChange({ platform: value })}
      />
      {failed && (
        <p className="filter-error" role="status">
          Los filtros no están disponibles.{' '}
          <button
            type="button"
            className="button"
            onClick={() => {
              if (genres.error) genres.retry();
              if (platforms.error) platforms.retry();
            }}
          >
            Recargar filtros
          </button>
        </p>
      )}
    </>
  );
}
