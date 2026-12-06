import { useForm } from "react-hook-form";

export default function Login() {
  const { register, handleSubmit } = useForm();

  const onSubmit = (data) => {
    console.log(data);
  };

  return (
    <div>
      <h2>Login Form</h2>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div>
          <input
            type="email"
            placeholder="Enter Email"
            {...register("email")}
          />
        </div>

        <br />

        <div>
          <input
            type="password"
            placeholder="Enter Password"
            {...register("password")}
          />
        </div>

        <br />

        <button type="submit">Login</button>
      </form>
    </div>
  );
}
