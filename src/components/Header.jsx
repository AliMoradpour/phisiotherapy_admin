import MoveBack from "../UI/MoveBack";

export default function Header({ title }) {
  return (
    <header className="col-span-3 m-8">
      <div>
        <h2 className="font-bold text-2xl">{title}</h2>
        <MoveBack />
      </div>
    </header>
  );
}
