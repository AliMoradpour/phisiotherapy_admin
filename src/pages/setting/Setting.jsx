import { useSelector } from "react-redux";

export default function Setting() {
  const { username } = useSelector((state) => state.auth);

  return (
    <section className="mx-8">
      <p className="font-light">Hi Dear</p>
      <h1 className="font-black text-3xl"><span className="mr-1 text-sm font-light">Dr.</span>{username}</h1>
    </section>
  );
}
