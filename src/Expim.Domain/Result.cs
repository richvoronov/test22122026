namespace Expim.Domain;

public readonly record struct Result<T>
{
    private readonly T? _value;
    private readonly Failure? _failure;

    private Result(T? value, Failure? failure)
    {
        _value = value;
        _failure = failure;
    }

    public bool Failed => _failure is not null;
    public T Value => Failed ? throw new InvalidOperationException(_failure!.Message) : _value!;
    public Failure Failure => _failure ?? throw new InvalidOperationException("The result is successful");

    public static implicit operator Result<T>(T value) => new(value, null);
    public static implicit operator Result<T>(Failure failure) => new(default, failure);
}

public enum FailureKind
{
    Invalid,
    NotFound,
    Conflict,
}

public sealed record Failure(string Message, FailureKind Kind = FailureKind.Invalid);
