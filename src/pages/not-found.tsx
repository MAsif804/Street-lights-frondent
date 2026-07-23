const NotFound = () => {
  return (
    <section className="flex h-screen flex-col items-center justify-center">
      <div className="flex max-w-[552px] flex-col items-center justify-center gap-[32px]">
        <h1 className="text-[180px] font-semibold leading-none text-black">Oops!</h1>
        <div className="flex w-full flex-col items-center gap-[16px]">
          <h1 className="text-center font-Roboto text-[24px] font-semibold leading-none text-black">
            404 - PAGE NOT FOUND
          </h1>
          <p className="text-center font-Roboto text-[16px] font-normal leading-normal text-black">
            The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
          </p>
        </div>
      </div>
    </section>
  );
};

export default NotFound;
